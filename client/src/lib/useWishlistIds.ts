"use client";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "./api";
import { useSession } from "./auth-client";

/** Wishlist ids for the signed-in user (null while unknown / logged out), plus a local updater for card toggles. */
export function useWishlistIds() {
  const { data: session } = useSession();
  const [ids, setIds] = useState<string[] | null>(null);

  // Clear stale ids when the signed-in user changes (adjust during render).
  const sessionKey = (session?.user as any)?.id ?? null;
  const [prevSessionKey, setPrevSessionKey] = useState(sessionKey);
  if (sessionKey !== prevSessionKey) {
    setPrevSessionKey(sessionKey);
    setIds(null);
  }

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    (async () => {
      try {
        const d = await apiFetch("/api/users/me/wishlist");
        if (!cancelled) setIds((d.items || []).map((l: any) => l.id));
      } catch {
        if (!cancelled) setIds([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session]);

  const toggle = useCallback((id: string, added: boolean) => {
    setIds((prev) => {
      if (prev === null) return prev;
      return added ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((x) => x !== id);
    });
  }, []);

  return { ids, toggle };
}
