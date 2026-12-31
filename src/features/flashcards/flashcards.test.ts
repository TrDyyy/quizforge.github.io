import { existsSync, readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { parseDeck } from "./parser";
import {
  answer,
  createSession,
  flip,
  move,
  restore,
  rate,
  reviewCounts,
} from "./session";
const sample =
  "# Bộ thẻ\n## Chương\nLời dẫn\n**Câu 1.** Một\n**Trả lời:** A\n**Mẹo:** nhớ **kỹ**\nCâu 2: Hai\nđáp án:\nB\ndòng 2\nví dụ: V\nmẹo: M";
const deck = {
  ...parseDeck(sample),
  id: "d",
  createdAt: "",
  ownerKey: "guest",
};
it("preserves multiline answers and stops before sources", () => {
  const result = parseDeck(
    "\ufeff" +
      sample.replaceAll("\n", "\r\n") +
      "\n## Tài liệu tham khảo\nCâu 3. Z",
  );
  expect(result.issues).toEqual([]);
  expect(result.cards).toMatchObject([
    { answer: "A", hint: "nhớ **kỹ**", example: "" },
    { answer: "B\ndòng 2", example: "V", hint: "M" },
  ]);
});
it("reports missing, repeated and misplaced fields at the source line", () => {
  const r = parseDeck("Câu 1. Q\nCâu 2. Q\nMẹo: M\nTrả lời: R\nĐáp án: X");
  expect(r.issues.map((i) => i.line)).toEqual([1, 3, 5, 1]);
  expect(r.valid).toBe(0);
});
it("limits duplicate warnings to the same chapter and skips empty chapters", () => {
  const one = "Câu 1. Q\nTrả lời: A\n";
  const r = parseDeck(one + one + "## Empty\n## New\n" + one, "test.md");
  expect(r.title).toBe("test");
  expect(r.chapters).toHaveLength(2);
  expect(r.issues).toMatchObject([{ line: 3, warning: true }]);
  expect(new Set(r.cards.map((c) => c.id)).size).toBe(3);
});
it("rejects a quiz key and options", () => {
  expect(parseDeck("Câu 1. Q\nA. B\nB. C\nC. Q\nD. X\nĐáp án: B").quiz).toBe(
    true,
  );
});
const file = "docs/TVU_PPNCKH_On_nhanh_7_chuong.md";
it.skipIf(!existsSync(file))("checks the local TVU document", () => {
  const d = parseDeck(readFileSync(file, "utf8"));
  expect(d.issues).toHaveLength(0);
  expect(d.cards.filter((c) => c.hint && c.answer)).toHaveLength(96);
  expect(
    d.chapters.map((ch) => d.cards.filter((c) => c.chapterId === ch.id).length),
  ).toEqual([14, 13, 26, 7, 15, 12, 9]);
  expect(d.cards[95].hint.includes("http")).toBe(false);
});
it("flips once per card and restores order", () => {
  const s = flip(flip(flip(createSession(deck, "study", "", true))));
  expect(s.flipped).toHaveLength(1);
  expect(move(s, 1).back).toBe(false);
  expect(restore(JSON.stringify(s), deck, "study")).toEqual(s);
});
it("locks revealed answers, preserves drafts and counts skipped entries", () => {
  const s = createSession(deck, "recall");
  expect(move(s, 1)).toBe(s);
  expect(answer(s, "revealed", " ")).toBe(s);
  const first = answer(s, "revealed", " x\ny ");
  expect(answer(first, "draft", "rewrite")).toBe(first);
  const second = answer(move(first, 1), "draft", "nháp");
  expect(move(move(second, -1), 1)).toEqual(second);
  const done = move(answer(answer(second, "draft", " "), "skipped", " "), 1);
  expect(done.done).toBe(true);
  expect(restore(JSON.stringify(done), deck, "recall").entries).toEqual({
    [s.ids[0]]: { state: "revealed", text: " x\ny " },
    [s.ids[1]]: { state: "skipped", text: "" },
  });
});
it("rejects stale sessions and completes one-card retries", () => {
  const s = createSession(deck, "recall", "", false, [deck.cards[0].id]);
  expect(move(answer(s, "skipped", ""), 1).done).toBe(true);
  expect(() =>
    restore(JSON.stringify(s), { ...deck, cards: [] }, "recall"),
  ).toThrow();
  expect(() =>
    restore(JSON.stringify(s), { ...deck, ownerKey: "other" }, "recall"),
  ).toThrow();
});

it("handles Markdown quiz keys under an H2 and malformed numbers", () => {
  expect(
    parseDeck("Câu 1. Q\nA. B\nB. C\nC. Q\nD. X\n## Đáp án\n1-A").quiz,
  ).toBe(true);
  expect(parseDeck("Câu 1. Q\nTrả lời: R\nCâu X. Q").issues[0].line).toBe(3);
});
it("rates only a revealed study card and permits corrections", () => {
  const s = createSession(deck, "study");
  expect(rate(s, "known")).toBe(s);
  const marked = rate(flip(s), "again");
  expect(reviewCounts(marked)).toEqual({
    again: [s.ids[0]],
    known: 0,
    unrated: 1,
  });
  const corrected = rate(marked, "known");
  expect(reviewCounts(corrected)).toEqual({ again: [], known: 1, unrated: 1 });
  expect(rate(corrected, "known").ratings).toEqual({});
  expect(restore(JSON.stringify(marked), deck, "study")).toEqual(marked);
});
it("isolates retries and rejects changed content with matching card IDs", () => {
  const done = move(
    rate(
      flip(move(rate(flip(createSession(deck, "study")), "again"), 1)),
      "known",
    ),
    1,
  );
  expect(rate(done, "again")).toBe(done);
  const retry = createSession(
    deck,
    "study",
    "",
    true,
    reviewCounts(done).again,
  );
  expect(retry.ids).toEqual([done.ids[0]]);
  expect(retry.ratings).toEqual({});
  expect(() =>
    restore(JSON.stringify(done), { ...deck, revision: 1 }, "study"),
  ).toThrow();
});
it("restores sessions created before ratings and revision tracking", () => {
  const old: Partial<ReturnType<typeof createSession>> = createSession(
    deck,
    "recall",
  );
  delete old.ratings;
  delete old.revision;
  expect(restore(JSON.stringify(old), deck, "recall").ratings).toEqual({});
});
it("accepts the downloadable template including optional fields", () => {
  const result = parseDeck(
    readFileSync("public/quizforge-mau-flashcards.md", "utf8"),
  );
  expect(result.valid).toBe(4);
  expect(result.issues).toEqual([]);
  expect(result.chapters).toHaveLength(2);
});
