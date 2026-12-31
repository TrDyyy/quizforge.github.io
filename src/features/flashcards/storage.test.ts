// @vitest-environment jsdom
import { it, expect } from "vitest";
import { retainOwner } from "./lifecycle";
import { persist, readSession, keyFor } from "./storage";
import { createSession } from "./session";
import { parseDeck } from "./parser";
it("clears other identities without touching quiz data or the current session", () => {
  const deck = {
    ...parseDeck("Câu 1. Q\nTrả lời: A"),
    id: "d",
    createdAt: "",
    ownerKey: "guest",
  };
  const other = { ...deck, ownerKey: "other" };
  sessionStorage.setItem("quizforge-quiz-options", "unchanged");
  for (const d of [deck, other])
    persist(keyFor(d.ownerKey, d.id, "study"), createSession(d, "study"));
  retainOwner("other");
  expect(readSession(deck, "study").session).toBeNull();
  expect(readSession(other, "study").session?.deckId).toBe("d");
  expect(sessionStorage.getItem("quizforge-quiz-options")).toBe("unchanged");
});
