"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { EmptyState, ErrorState, Stars } from "@/components/ui";
import { bdt } from "@/lib/market";

export default function MyReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState<any[] | null>(null);
  const [reviewable, setReviewable] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [rating, setRating] = useState<Record<string, number>>({});
  const [comment, setComment] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      const [rev, orders] = await Promise.all([apiFetch("/api/reviews/mine"), apiFetch("/api/orders/mine?limit=50")]);
      setReviews(rev.items || []);
      setReviewable((orders.items || []).filter((o: any) => o.status === "delivered" && !o.hasReview));
    } catch (e: any) { setError(e.message || "Could not load reviews"); }
  }, []);
  useEffect(() => {
    (async () => { await load(); })();
  }, [load]);

  async function submit(orderId: string) {
    setBusy(orderId);
    try {
      await apiFetch("/api/reviews", { method: "POST", body: { orderId, rating: rating[orderId] || 5, comment: comment[orderId] || "" } });
      toast("Review submitted");
      await load();
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusy(""); }
  }

  if (error) return <ErrorState message={error} retry={load} />;

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-black">My Reviews</h1>

      <h2 className="mt-6 font-bold">Ready to review</h2>
      <div className="mt-3 space-y-3">
        {!reviewable.length ? (
          <EmptyState title="Nothing to review right now" hint="Delivered orders appear here so you can leave one review per order." />
        ) : (
          reviewable.map((o) => (
            <form key={o.id} className="card space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); submit(o.id); }}>
              <p className="font-semibold">{o.listingTitle || "Product"} <span className="text-sm font-normal text-stone-500">· {bdt(o.amount)} · seller {o.seller?.name || ""}</span></p>
              <label><span className="label mb-1">Rating</span>
                <span className="flex items-center gap-2">
                  <input type="range" min="1" max="5" step="1" value={rating[o.id] || 5} onChange={(e) => setRating({ ...rating, [o.id]: Number(e.target.value) })} aria-label="Rating" className="min-h-11 flex-1 sm:flex-none" />
                  <Stars value={rating[o.id] || 5} /> <strong>{rating[o.id] || 5}</strong>
                </span>
              </label>
              <label><span className="label mb-1">Comment</span><input className="input" value={comment[o.id] || ""} onChange={(e) => setComment({ ...comment, [o.id]: e.target.value })} maxLength={1000} placeholder="How was the product and seller?" /></label>
              <button className="btn-primary !py-2" disabled={busy === o.id}>{busy === o.id ? "Submitting…" : "Submit Review"}</button>
            </form>
          ))
        )}
      </div>

      <h2 className="mt-10 font-bold">Reviews you&apos;ve submitted</h2>
      <div className="mt-3 space-y-3">
        {!reviews ? (
          <div className="p-6 text-center text-stone-500">Loading…</div>
        ) : reviews.length ? (
          reviews.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Stars value={r.rating} /> <strong>{r.rating}/5</strong>
                <span className="text-sm text-stone-500">for seller {r.seller?.name || "—"}</span>
              </div>
              {r.comment && <p className="mt-2 text-sm">“{r.comment}”</p>}
              <p className="mt-1 text-xs text-stone-400">Order <Link className="underline" href={`/dashboard/user/orders/${r.orderId}`}>{String(r.orderId).slice(-8)}</Link></p>
            </div>
          ))
        ) : (
          <EmptyState title="No reviews submitted yet" />
        )}
      </div>
    </div>
  );
}
