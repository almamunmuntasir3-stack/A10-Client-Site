"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { EmptyState, ErrorState, Stars } from "@/components/ui";

export default function SellerReviewsPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  async function load() {
    try { setData(await apiFetch("/api/reviews/seller/me")); }
    catch (e: any) { setError(e.message || "Could not load reviews"); }
  }
  useEffect(() => {
    (async () => { await load(); })();
  }, []);

  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <div className="p-10 text-center text-stone-500">Loading reviews…</div>;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black">Seller Reviews</h1>
      <p className="mt-2 flex items-center gap-2 text-sm text-stone-500">
        <Stars value={data.average || 0} /> {data.average ? `${data.average} average` : "No ratings yet"} · {data.total} review{data.total === 1 ? "" : "s"}
      </p>
      <div className="mt-5 space-y-3">
        {data.items.length ? (
          data.items.map((r: any) => (
            <div key={r.id} className="card p-4 sm:p-5">
              <Stars value={r.rating} />
              {r.comment && <p className="mt-2 text-sm">“{r.comment}”</p>}
              <p className="mt-1 text-xs text-stone-400">From {r.reviewer?.name || "a buyer"}</p>
            </div>
          ))
        ) : (
          <EmptyState title="No reviews yet" hint="Buyers can review you after their orders are delivered." />
        )}
      </div>
    </div>
  );
}
