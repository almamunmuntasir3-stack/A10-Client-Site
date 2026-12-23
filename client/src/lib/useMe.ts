"use client";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "./api";
import { useSession } from "./auth-client";
import type { Me } from "./market";

/** Trusted profile comes from Express/MongoDB (role, sellerStatus, wishlist); session is only a fallback. */
export function useMe() {
  const { data: session, isPending } = useSession();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const data = await apiFetch("/api/users/me");
      setMe(data);
      setError("");
      return data as Me;
    } catch (e: any) {
      setError(e.message || "Could not load your profile");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending || !session) return;
    (async () => {
      await refresh();
    })();
  }, [isPending, session, refresh]);

  const fallback: Me | null = me ?? (session?.user
    ? {
        id: (session.user as any).id,
        name: session.user.name || "",
        email: session.user.email || "",
        image: (session.user as any).image || null,
        role: ((session.user as any).role === "vendor" ? "seller" : (session.user as any).role) || "user",
        sellerStatus: (session.user as any).sellerStatus || null,
        phone: (session.user as any).phone || "",
        address: (session.user as any).address || "",
      }
    : null);

  // Root-cause fix for "logout doesn't log out": the cached Express profile
  // in `me` state must never outlive the Better Auth session. The fetch
  // effect above deliberately does nothing once the session is gone, so
  // derive the signed-out state here — as soon as useSession reports no
  // session (signOut clears it), every consumer immediately sees me=null
  // (header switches to Login/Register, dashboard guard redirects to login),
  // and a browser refresh cannot resurrect the profile.
  const signedOut = !isPending && !session;

  return {
    me: signedOut ? null : fallback,
    rawMe: signedOut ? null : me,
    loading: isPending || (loading && !!session),
    error: signedOut ? "" : error,
    refresh,
    session,
  };
}
