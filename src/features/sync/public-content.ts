import { z } from "zod";
import { payloadFor, payloadSchema } from "./deck-data";
import type { Deck } from "../flashcards/parser";

export const publicPrefix = "public-";
export const summary = z.object({
  id: z.uuid(),
  version: z.uuid(),
  title: z.string(),
  card_count: z.number().int().positive(),
  chapter_count: z.number().int().positive(),
});
export type Publication = z.infer<typeof summary>;
export function publicContent(deck: Deck) {
  const data = payloadFor(deck);
  if (!data || deck.ownerKey === "guest" || deck.publication)
    throw Error("Chỉ được đăng bộ thẻ riêng.");
  return { title: data.title, chapters: data.chapters, cards: data.cards };
}

export function publicDeck(row: unknown, owner: string): Deck {
  const { id, version, content } = summary
    .extend({
      content: z.object({
        title: z.string(),
        cards: z.array(z.unknown()),
        chapters: z.array(z.unknown()),
      }),
    })
    .parse(row);
  const data = payloadSchema.parse({
    ...content,
    createdAt: new Date(0).toISOString(),
    stars: [],
  });

  return {
    ...data,
    id: publicPrefix + id,
    publication: version,
    ownerKey: owner,
  };
}
