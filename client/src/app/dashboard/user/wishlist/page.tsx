"use client";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import ListingCard from "@/components/ListingCard";
import { EmptyState, ErrorState } from "@/components/ui";
import type { Listing } from "@/lib/market";

export default function WishlistPage() {
  const toast = useToast();
  const [items, setItems] = useState<Listing[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await apiFetch("/api/users/me/wishlist");
      setItems(d.items || []);
    } catch (e: any) { setError(e.message || "Could not load wishlist"); }
  }, []);
  useEffect(() => {
    (async () => { await load(); })();
  }, [load]);

  function onToggle(id: string, added: boolean) {
    if (!added) setItems((prev) => (prev || []).filter((x) => x.id !== id));
    else toast("Saved to wishlist");
  }

  return (
    <div>
      <h1 className="text-2xl font-black">My Wishlist</h1>
      <p className="mt-1 text-sm text-stone-500">Products you&apos;ve saved for later.</p>
      <div className="mt-6">
        {error ? (
          <ErrorState message={error} retry={load} />
        ) : !items ? (
          <div className="p-8 text-center text-stone-500">Loading wishlist…</div>
        ) : items.length ? (
          <div className="grid auto-rows-fr grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {items.map((l) => <ListingCard key={l.id} listing={l} wishlisted onWishlist={onToggle} />)}
          </div>
        ) : (
          <EmptyState title="Your wishlist is empty" hint="Tap the heart on any listing to save it here." />
        )}
      </div>
    </div>
  );
}
