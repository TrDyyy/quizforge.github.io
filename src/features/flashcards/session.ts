import { z } from "zod";
import type { Deck } from "./parser";
export type Mode = "study" | "recall";
const schema = z.object({
  version: z.literal(1),
  publication: z.uuid().optional(),
  revision: z.number().int().default(0),
  ratings: z.record(z.string(), z.enum(["known", "again"])).default({}),
  owner: z.string(),
  deckId: z.string(),
  mode: z.enum(["study", "recall"]),
  chapter: z.string(),
  shuffle: z.boolean(),
  subset: z.array(z.string()).optional(),
  ids: z.array(z.string()).min(1),
  index: z.number().int().nonnegative(),
  done: z.boolean(),
  back: z.boolean(),
  flipped: z.array(z.string()),
  entries: z.record(
    z.string(),
    z.object({
      state: z.enum(["draft", "revealed", "skipped"]),
      text: z.string(),
    }),
  ),
});
export type Session = z.infer<typeof schema>;
export function scope(deck: Deck, chapter: string) {
  return deck.cards
    .filter((c) => !chapter || c.chapterId === chapter)
    .map((c) => c.id);
}
export function createSession(
  deck: Deck,
  mode: Mode,
  chapter = "",
  shuffle = false,
  subset?: string[],
): Session {
  const ids = subset ? [...subset] : scope(deck, chapter);
  if (shuffle)
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
  return {
    version: 1,
    publication: deck.publication,
    revision: deck.revision ?? 0,
    ratings: {},
    owner: deck.ownerKey,
    deckId: deck.id,
    mode,
    chapter,
    shuffle,
    subset,
    ids,
    index: 0,
    done: false,
    back: false,
    flipped: [],
    entries: {},
  };
}
export function restore(raw: string, deck: Deck, mode: Mode) {
  const s = schema.parse(JSON.parse(raw));
  const allowed = new Set(scope(deck, s.chapter)),
    ids = new Set(s.ids);
  const invalidEntry = Object.entries(s.entries).some(
    ([id, e]) =>
      !ids.has(id) ||
      mode !== "recall" ||
      (e.state === "skipped" && e.text !== "") ||
      (e.state === "revealed" && !e.text.trim()),
  );
  if (
    s.publication !== deck.publication ||
    s.revision !== (deck.revision ?? 0) ||
    Object.keys(s.ratings).some(
      (id) => mode !== "study" || !s.flipped.includes(id),
    ) ||
    s.owner !== deck.ownerKey ||
    s.deckId !== deck.id ||
    s.mode !== mode ||
    s.index >= ids.size ||
    ids.size !== s.ids.length ||
    s.ids.some((id) => !allowed.has(id)) ||
    (s.subset
      ? s.subset.length !== ids.size ||
        new Set(s.subset).size !== ids.size ||
        s.subset.some((id) => !ids.has(id))
      : ids.size !== allowed.size) ||
    new Set(s.flipped).size !== s.flipped.length ||
    s.flipped.some((id) => !ids.has(id)) ||
    invalidEntry ||
    (s.done && s.index !== ids.size - 1) ||
    (s.back && !s.flipped.includes(s.ids[s.index])) ||
    (mode === "recall" &&
      (s.back ||
        s.flipped.length ||
        s.ids
          .slice(0, s.done ? ids.size : s.index)
          .some((id) => !s.entries[id] || s.entries[id].state === "draft")))
  )
    throw Error("Phiên không còn khớp");
  return s;
}
export function flip(s: Session) {
  const id = s.ids[s.index];
  return {
    ...s,
    back: !s.back,
    flipped: s.flipped.includes(id) ? s.flipped : [...s.flipped, id],
  };
}
export function answer(
  s: Session,
  state: "draft" | "revealed" | "skipped",
  text: string,
): Session {
  const id = s.ids[s.index],
    previous = s.entries[id];
  if (
    s.done ||
    s.mode !== "recall" ||
    (previous && previous.state !== "draft") ||
    (state === "revealed" && !text.trim()) ||
    (state === "skipped" && text.trim())
  )
    return s;
  return {
    ...s,
    entries: {
      ...s.entries,
      [id]: { state, text: state === "skipped" ? "" : text },
    },
  };
}
export function move(s: Session, delta: 1 | -1) {
  const entry = s.entries[s.ids[s.index]];
  if (
    s.done ||
    s.index + delta < 0 ||
    (delta === 1 && s.mode === "recall" && (!entry || entry.state === "draft"))
  )
    return s;
  return s.index + delta === s.ids.length
    ? { ...s, done: true }
    : { ...s, index: s.index + delta, back: false };
}

export function rate(s: Session, value: "known" | "again"): Session {
  if (s.mode !== "study" || !s.back || s.done) return s;
  const id = s.ids[s.index];
  const ratings = { ...s.ratings };
  if (ratings[id] === value) delete ratings[id];
  else ratings[id] = value;
  return { ...s, ratings };
}
export function reviewCounts(s: Session) {
  const again = s.ids.filter((id) => s.ratings[id] === "again");
  const known = s.ids.filter((id) => s.ratings[id] === "known").length;
  return { again, known, unrated: s.ids.length - known - again.length };
}
