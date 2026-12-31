import { restore, type Mode, type Session } from "./session";
import type { Deck } from "./parser";
import { memory, keyFor } from "./lifecycle";
export { keyFor } from "./lifecycle";
export function persist(key: string, s: Session | null) {
  const raw = s ? JSON.stringify(s) : null;
  memory.set(key, raw);
  try {
    if (raw) sessionStorage.setItem(key, raw);
    else sessionStorage.removeItem(key);
    memory.delete(key);
    return true;
  } catch {
    try {
      sessionStorage.removeItem(key);
    } catch {}
    return false;
  }
}
export function readSession(deck: Deck, mode: Mode) {
  const key = keyFor(deck.ownerKey, deck.id, mode);
  let raw = memory.get(key),
    volatile = raw !== undefined;
  if (!volatile)
    try {
      raw = sessionStorage.getItem(key);
    } catch {
      volatile = true;
    }
  try {
    return {
      session: raw ? restore(raw, deck, mode) : null,
      volatile,
      invalid: false,
    };
  } catch {
    return { session: null, volatile, invalid: true };
  }
}
