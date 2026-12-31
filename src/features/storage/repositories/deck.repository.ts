import { db } from "../db";
import type { Deck } from "../../flashcards/parser";
import { supabase } from "@/lib/supabase/client";

export async function listDecks(owner: string) {
  return db.flashcardDecks
    .where("ownerKey")
    .equals(owner)
    .reverse()
    .sortBy("createdAt");
}
export async function getDeck(owner: string, id: string) {
  const deck = await db.flashcardDecks.get(id);
  return deck?.ownerKey === owner ? deck : undefined;
}
export async function saveDeck(deck: Deck) {
  const { data, error } = await supabase.auth.getSession();
  if (error || (data.session?.user.id ?? "guest") !== deck.ownerKey)
    throw new Error("Phiên đã thay đổi");
  await db.flashcardDecks.add(deck);
}

type Change =
  | { type: "star"; id: string }
  | { type: "delete" }
  | {
      type: "edit";
      title: string;
      cards: Deck["cards"];
      chapters: Deck["chapters"];
    };
export async function changeDeck(deck: Deck, change: Change) {
  const { data, error } = await supabase.auth.getSession();
  if (error || (data.session?.user.id ?? "guest") !== deck.ownerKey)
    throw Error("Phiên đã thay đổi");
  await db.transaction("rw", db.flashcardDecks, async () => {
    const current = await getDeck(deck.ownerKey, deck.id);
    if (
      !current ||
      current.revision !== deck.revision ||
      current.title !== deck.title
    )
      throw Error("Bộ thẻ đã thay đổi");
    if (change.type === "delete") return db.flashcardDecks.delete(deck.id);
    const stars = new Set(current.stars);
    if (change.type === "star") {
      if (!current.cards.some((c) => c.id === change.id))
        throw Error("Không tìm thấy thẻ");
      if (stars.has(change.id)) stars.delete(change.id);
      else stars.add(change.id);
      await db.flashcardDecks.update(deck.id, { stars: [...stars] });
      return;
    }
    const { cards, chapters, title } = change;
    if (
      !title.trim() ||
      !cards.length ||
      cards.some((c) => !c.question.trim() || !c.answer.trim())
    )
      throw Error("Nội dung không hợp lệ");
    const changed = cards !== deck.cards || chapters !== deck.chapters;
    await db.flashcardDecks.put({
      ...current,
      title: title.trim(),
      cards,
      chapters,
      stars: cards.filter((c) => stars.has(c.id)).map((c) => c.id),
      revision: (current.revision ?? 0) + Number(changed),
    });
  });
}
