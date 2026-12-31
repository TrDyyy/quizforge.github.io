import { z } from "zod";
import type { Deck } from "../flashcards/parser";

const nonempty = z.string().refine((value) => !!value.trim());
export const payloadSchema = z
  .object({
    title: nonempty,
    createdAt: z.iso.datetime(),
    chapters: z.array(z.object({ id: nonempty, title: nonempty })).min(1),
    cards: z
      .array(
        z.object({
          id: nonempty,
          chapterId: nonempty,
          sourceNumber: z.number().int().positive(),
          question: nonempty,
          answer: nonempty,
          example: z.string(),
          hint: z.string(),
        }),
      )
      .min(1),
    stars: z.array(z.string()),
  })
  .refine((data) => {
    const chapters = new Set(data.chapters.map((c) => c.id)),
      ids = new Set(data.cards.map((c) => c.id));
    return (
      chapters.size === data.chapters.length &&
      ids.size === data.cards.length &&
      data.cards.every((c) => chapters.has(c.chapterId)) &&
      data.stars.every((id) => ids.has(id))
    );
  });
export const remoteSchema = z.object({
  id: z.uuid(),
  user_id: z.uuid(),
  version: z.uuid(),
  payload: payloadSchema.nullable(),
});
export type Remote = z.infer<typeof remoteSchema>;
export function payloadFor(deck: Deck) {
  if (deck.deleted) return null;
  return payloadSchema.parse({ ...deck, stars: deck.stars ?? [] });
}
export function dirty(deck: Deck) {
  return !deck.cloudBase || deck.cloudBase !== deck.changeId;
}
export function mergeDeck(
  owner: string,
  local: Deck | undefined,
  row: Remote,
): { deck?: Deck; copy?: Deck; conflict?: boolean } {
  if (
    row.user_id !== owner ||
    (local && (local.ownerKey !== owner || local.id !== row.id))
  )
    throw Error("Bộ thẻ không thuộc tài khoản hiện tại.");
  if (local?.cloudBase === row.version) return {};
  // A previous upload may have committed just before its connection dropped.
  if (local?.changeId === row.version)
    return { deck: { ...local, cloudBase: row.version } };
  const conflict = !!local && dirty(local) && !(local.deleted && !row.payload);
  const copy =
    conflict && local && !local.deleted
      ? {
          ...local,
          id: crypto.randomUUID(),
          title: local.title + " (bản trên máy)",
          cloudBase: undefined,
          changeId: undefined,
        }
      : undefined;
  const previous = local && payloadFor(local);
  const contentChanged =
    !local ||
    JSON.stringify([previous?.chapters, previous?.cards]) !==
      JSON.stringify([row.payload?.chapters, row.payload?.cards]);
  const deck: Deck = {
    id: row.id,
    ownerKey: owner,
    cloudBase: row.version,
    changeId: row.version,
    revision: (local?.revision ?? 0) + Number(contentChanged),
    ...(row.payload ?? {
      title: "",
      cards: [],
      chapters: [],
      createdAt: new Date().toISOString(),
      deleted: true,
    }),
  };
  return { deck, copy, conflict };
}
