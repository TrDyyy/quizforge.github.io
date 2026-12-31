import { db } from "../db";
import type { Deck } from "../../flashcards/parser";
import { supabase } from "@/lib/supabase/client";

export async function listDecks(owner: string) {
  return db.flashcardDecks
    .where("ownerKey")
    .equals(owner)
    .filter((deck) => !deck.deleted)
    .reverse()
    .sortBy("createdAt");
}
export async function getDeck(owner: string, id: string) {
  const deck = await db.flashcardDecks.get(id);
  return deck?.ownerKey === owner && !deck.deleted ? deck : undefined;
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
  if (deck.publication) {
    if (change.type !== "star" || !deck.cards.some((c) => c.id === change.id))
      throw Error("Bộ thẻ công khai chỉ cho phép đánh dấu.");
    await db.transaction("rw", db.settings, async () => {
      const stars = new Set((await withPersonalStars(deck)).stars);
      if (!stars.delete(change.id)) stars.add(change.id);
      await db.settings.put({ key: starKey(deck), value: [...stars] });
    });
    return;
  }
  await db.transaction("rw", db.flashcardDecks, async () => {
    const current = await getDeck(deck.ownerKey, deck.id);
    if (
      !current ||
      current.revision !== deck.revision ||
      current.title !== deck.title
    )
      throw Error("Bộ thẻ đã thay đổi");
    const changeId = crypto.randomUUID();
    if (change.type === "delete") {
      if (deck.ownerKey === "guest") return db.flashcardDecks.delete(deck.id);
      await db.flashcardDecks.put({
        id: deck.id,
        ownerKey: deck.ownerKey,
        createdAt: deck.createdAt,
        cloudBase: current.cloudBase,
        changeId,
        deleted: true,
        title: "",
        cards: [],
        chapters: [],
      });
      return;
    }
    const stars = new Set(current.stars);
    if (change.type === "star") {
      if (!current.cards.some((c) => c.id === change.id))
        throw Error("Không tìm thấy thẻ");
      if (stars.has(change.id)) stars.delete(change.id);
      else stars.add(change.id);
      await db.flashcardDecks.update(deck.id, { changeId, stars: [...stars] });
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
      changeId,
      title: title.trim(),
      cards,
      chapters,
      stars: cards.filter((c) => stars.has(c.id)).map((c) => c.id),
      revision: (current.revision ?? 0) + Number(changed),
    });
  });
}

function starKey(deck: Deck) {
  return "public-stars:" + deck.ownerKey + ":" + deck.id;
}
export async function withPersonalStars(deck: Deck): Promise<Deck> {
  const stored = (await db.settings.get(starKey(deck)))?.value;
  const ids = new Set(Array.isArray(stored) ? stored : []);
  return {
    ...deck,
    stars: deck.cards.filter((c) => ids.has(c.id)).map((c) => c.id),
  };
}
