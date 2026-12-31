import type { Mode } from "./session";
const prefix = "quizforge-flashcards:v1:";
export const memory = new Map<string, string | null>();
export const keyFor = (owner: string, id: string, mode: Mode) =>
  prefix + owner + ":" + id + ":" + mode;

// A tab can resume after a sign-out in a different tab.
export function retainOwner(owner: string) {
  const stale = (key: string) =>
    key.startsWith(prefix) && !key.startsWith(prefix + owner + ":");
  for (const key of memory.keys()) if (stale(key)) memory.delete(key);
  try {
    for (const key of Object.keys(sessionStorage))
      if (stale(key)) sessionStorage.removeItem(key);
  } catch {
    /* Session storage disabled. */
  }
}
