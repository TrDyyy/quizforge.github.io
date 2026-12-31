import { it, expect } from "vitest";
import { parseDeck, type Deck } from "../flashcards/parser";
import { dirty, mergeDeck, payloadFor, remoteSchema } from "./deck-data";
const owner = crypto.randomUUID(),
  id = crypto.randomUUID(),
  version = crypto.randomUUID();
const original: Deck = {
  ...parseDeck("# Test\nCâu 1. Q\nTrả lời: A"),
  id,
  ownerKey: owner,
  createdAt: new Date().toISOString(),
  revision: 3,
};
const row = { id, user_id: owner, version, payload: payloadFor(original) };
const clean = { ...original, cloudBase: version, changeId: version };
it("serializes only deck fields and no session content", () => {
  const input = {
    ...original,
    entries: { draft: "private" },
    stars: [original.cards[0].id],
  };
  const payload = payloadFor(input)!;
  expect(Object.keys(payload).sort()).toEqual([
    "cards",
    "chapters",
    "createdAt",
    "stars",
    "title",
  ]);
  expect(JSON.stringify(payload)).not.toContain("private");
  expect(payload.stars).toHaveLength(1);
  expect(payloadFor({ ...input, deleted: true })).toBeNull();
});
it("rejects foreign accounts and dangling card references", () => {
  expect(() => mergeDeck("guest", undefined, row)).toThrow();
  expect(() =>
    mergeDeck(owner, { ...original, ownerKey: "guest" }, row),
  ).toThrow();
  expect(() =>
    remoteSchema.parse({
      ...row,
      payload: { ...row.payload, stars: ["missing"] },
    }),
  ).toThrow();
});
it("keeps local changes when cloud is unchanged and recognizes a retried upload", () => {
  const local = { ...clean, title: "local", changeId: crypto.randomUUID() };
  expect(mergeDeck(owner, local, row)).toEqual({});
  expect(dirty(local)).toBe(true);
  const sent = mergeDeck(owner, local, {
    ...row,
    version: local.changeId,
    payload: payloadFor(local),
  });
  expect(dirty(sent.deck!)).toBe(false);
  expect(sent.copy).toBeUndefined();
});
it("preserves both sides of conflicting edits and deletes", () => {
  const local = { ...clean, title: "local", changeId: crypto.randomUUID() };
  for (const payload of [row.payload, null]) {
    const merged = mergeDeck(owner, local, {
      ...row,
      version: crypto.randomUUID(),
      payload,
    });
    expect(merged.conflict).toBe(true);
    expect(merged.copy?.title).toContain("local");
    expect(merged.copy?.id).not.toBe(id);
    expect(dirty(merged.copy!)).toBe(true);
    expect(dirty(merged.deck!)).toBe(false);
    expect(!!merged.deck?.deleted).toBe(!payload);
  }
});
it("applies deletion once without re-uploading content", () => {
  const deleted = { ...row, version: crypto.randomUUID(), payload: null };
  const result = mergeDeck(owner, clean, deleted);
  expect(result.deck?.cards).toEqual([]);
  expect(result.copy).toBeUndefined();
  expect(mergeDeck(owner, result.deck, deleted)).toEqual({});
});
it("keeps the session revision on star updates and invalidates changed content", () => {
  const newer = { ...row, version: crypto.randomUUID() };
  const starred = { ...original, stars: [original.cards[0].id] };
  expect(
    mergeDeck(owner, clean, { ...newer, payload: payloadFor(starred) }).deck
      ?.revision,
  ).toBe(3);
  const edited = {
    ...original,
    cards: [{ ...original.cards[0], question: "New" }],
  };
  expect(
    mergeDeck(owner, clean, { ...newer, payload: payloadFor(edited) }).deck
      ?.revision,
  ).toBe(4);
});
