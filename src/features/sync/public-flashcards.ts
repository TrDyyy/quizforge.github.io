import { supabase } from "@/lib/supabase/client";
import type { Deck } from "../flashcards/parser";
import {
  publicDeck,
  publicContent,
  publicPrefix,
  summary,
  type Publication,
} from "./public-content";
import { z } from "zod";

const table = "published_flashcards";
export async function browseDecks() {
  const results: Publication[] = [];
  for (;;) {
    const { data, error } = await supabase
      .rpc("browse_flashcards")
      .order("id")
      .range(results.length, results.length + 99);
    if (error) throw error;
    if (!data?.length) return results;
    results.push(...summary.array().parse(data));
    if (data.length < 100) return results;
  }
}
export async function fetchPublished(id: string, owner: string) {
  const uuid = z.uuid().safeParse(id.slice(publicPrefix.length));
  if (!uuid.success) return;
  const { data, error } = await supabase
    .rpc("browse_flashcards", { deck_id: uuid.data })
    .maybeSingle();
  if (error) throw error;
  if (data) return publicDeck(data, owner);
}
const listing = z.object({
  id: z.uuid(),
  version: z.uuid(),
  title: z.string(),
});
export type Listing = z.infer<typeof listing>;
export async function ownPublications(owner: string) {
  const { data, error } = await supabase
    .from(table)
    .select("id,version,title:payload->>title")
    .eq("publisher_id", owner)
    .order("id");
  if (error) throw error;
  return listing.array().parse(data);
}
export async function publish(owner: string, deck: Deck, previous?: Listing) {
  if (deck.ownerKey !== owner || (previous && previous.id !== deck.id))
    throw Error("Sai bộ thẻ");
  const payload = publicContent(deck);
  const query = previous
    ? supabase
        .from(table)
        .update({ payload, version: crypto.randomUUID() })
        .eq("id", deck.id)
        .eq("publisher_id", owner)
        .eq("version", previous.version)
    : supabase
        .from(table)
        .insert({ id: deck.id, publisher_id: owner, payload });
  const { error } = await query.select("id").single();
  if (error) throw error;
}
export async function unpublish(owner: string, item: Listing) {
  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", item.id)
    .eq("publisher_id", owner)
    .eq("version", item.version)
    .select("id")
    .single();
  if (error) throw error;
}
