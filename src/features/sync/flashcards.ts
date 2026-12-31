import { supabase } from "@/lib/supabase/client";
import { db } from "../storage/db";
import { dirty, mergeDeck, payloadFor, remoteSchema } from "./deck-data";

type Direction = "push" | "pull" | "both";
const table = "flashcard_decks";

export async function syncDecks(direction: Direction, expectedOwner: string) {
  const { data, error } = await supabase.auth.getUser();
  const owner = data.user?.id;
  if (error || !owner || owner !== expectedOwner)
    throw Error("Hãy đăng nhập lại để đồng bộ thẻ.");
  let pulled = 0,
    pushed = 0,
    conflicts = 0;
  const decks = db.flashcardDecks;
  if (direction !== "push") {
    let after = "";
    while (true) {
      let query = supabase
        .from(table)
        .select("id,user_id,version,payload")
        .eq("user_id", owner)
        .order("id")
        .limit(50);
      if (after) query = query.gt("id", after);
      const { data: rows, error } = await query;
      if (error) throw error;
      if (!rows?.length) break;
      for (const raw of rows) {
        const row = remoteSchema.parse(raw);
        await db.transaction("rw", decks, async () => {
          const { deck, copy, conflict } = mergeDeck(
            owner,
            await decks.get(row.id),
            row,
          );
          if (copy) await decks.add(copy);
          if (conflict) conflicts++;
          if (deck) {
            await decks.put(deck);
            pulled++;
          }
        });
        after = row.id;
      }
    }
  }
  if (direction !== "pull") {
    const pending = await decks
      .where("ownerKey")
      .equals(owner)
      .filter(dirty)
      .toArray();
    for (const snapshot of pending) {
      // Persist the token before sending so retries can identify a successful write.
      const version = snapshot.changeId ?? crypto.randomUUID();
      if (!snapshot.changeId) {
        const ready = await db.transaction("rw", decks, async () => {
          const now = await decks.get(snapshot.id);
          if (!now || now.ownerKey !== owner || now.changeId) return false;
          await decks.update(snapshot.id, { changeId: version });
          return true;
        });
        if (!ready) {
          conflicts++;
          continue;
        }
      }
      const values = { version, payload: payloadFor(snapshot) };
      const write = snapshot.cloudBase
        ? supabase
            .from(table)
            .update(values)
            .eq("user_id", owner)
            .eq("id", snapshot.id)
            .eq("version", snapshot.cloudBase)
        : supabase
            .from(table)
            .insert({ ...values, user_id: owner, id: snapshot.id });
      const { data: result, error } = await write.select("version");
      if (error && error.code !== "23505") throw error;
      if (!result?.length) {
        conflicts++;
        continue;
      }
      await db.transaction("rw", decks, async () => {
        const now = await decks.get(snapshot.id);
        if (now?.ownerKey === owner && now.cloudBase === snapshot.cloudBase)
          await decks.update(snapshot.id, { cloudBase: version });
      });
      pushed++;
    }
  }
  return { pulled, pushed, conflicts };
}
export async function deckSyncMessage(direction: Direction, owner: string) {
  try {
    const { pulled, pushed, conflicts } = await syncDecks(direction, owner);
    const counts = [
      direction !== "push" && "nhận " + pulled,
      direction !== "pull" && "gửi " + pushed,
    ]
      .filter(Boolean)
      .join(", ");
    return (
      "Thẻ ghi nhớ đã " +
      counts +
      " thay đổi." +
      (conflicts
        ? " Có " +
          conflicts +
          " xung đột. Kiểm tra bản trên máy và đồng bộ lại."
        : "")
    );
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error ? error.code : null;
    return code === "PGRST205" || code === "42P01"
      ? "Chưa có bảng flashcard_decks trên Supabase. Cần chạy migration Flashcards."
      : "Chưa đồng bộ hết thẻ ghi nhớ. Kiểm tra tài khoản, mạng và quyền truy cập rồi thử lại.";
  }
}
