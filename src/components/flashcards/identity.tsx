"use client";
import { createContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase/client";
import { retainOwner } from "@/features/flashcards/lifecycle";

export const Identity = createContext("");
export function FlashIdentity({ children }: { children: ReactNode }) {
  const [owner, setOwner] = useState("");
  useEffect(() => {
    let previous = "";
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const next = session?.user.id ?? "guest";
      if (previous !== next) retainOwner(next);
      previous = next;
      setOwner(next);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return <Identity.Provider value={owner}>{children}</Identity.Provider>;
}
