import { expect, it } from "vitest";
import { parseDeck } from "../flashcards/parser";
import { createSession, restore } from "../flashcards/session";
import { publicContent, publicDeck } from "./public-content";

const parsed = parseDeck("# Example\nCâu 1. Q\nTrả lời: A\nVí dụ: E\nMẹo: H");
const privateDeck = {
  ...parsed,
  id: crypto.randomUUID(),
  ownerKey: crypto.randomUUID(),
  createdAt: new Date().toISOString(),
  stars: [parsed.cards[0].id],
  draft: "personal",
  revision: 3,
};
const content = publicContent(privateDeck);
const row = {
  id: privateDeck.id,
  version: crypto.randomUUID(),
  title: "Example",
  card_count: 1,
  chapter_count: 1,
  content,
};
it("publishes only learning content", () => {
  expect(content).toEqual({
    title: "Example",
    chapters: parsed.chapters,
    cards: parsed.cards,
  });
  expect(() => publicContent({ ...privateDeck, deleted: true })).toThrow();
  expect(() => publicContent({ ...privateDeck, ownerKey: "guest" })).toThrow();
});
it("keeps a public session distinct from the private source and other readers", () => {
  const reader = publicDeck(row, privateDeck.ownerKey);
  expect(reader.id).not.toBe(privateDeck.id);
  expect(reader.stars).toEqual([]);
  expect(() => publicContent(reader)).toThrow();
  const raw = JSON.stringify(createSession(reader, "recall"));
  expect(() => restore(raw, reader, "recall")).not.toThrow();
  expect(() => restore(raw, publicDeck(row, "guest"), "recall")).toThrow();
  expect(() => restore(raw, privateDeck, "recall")).toThrow();
});
it("rejects stale sessions after a published update and malformed content", () => {
  const deck = publicDeck(row, "guest");
  const newer = publicDeck({ ...row, version: crypto.randomUUID() }, "guest");
  expect(newer.id).toBe(deck.id);
  expect(() =>
    restore(JSON.stringify(createSession(deck, "study")), newer, "study"),
  ).toThrow();
  expect(() =>
    publicDeck({ ...row, content: { ...content, cards: [] } }, "guest"),
  ).toThrow();
});
