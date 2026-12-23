"use client";
import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { ConfirmDialog, EmptyState, ErrorState, Pagination, Stars, fmtDate } from "@/components/ui";

export default function AdminReviewsPage() {
  const toast = useToast();
  const [data, setData] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (p = page) => {
    const params = new URLSearchParams({ page: String(p), limit: "15" });
    if (search.trim()) params.set("search", search.trim());
    try { setData(await apiFetch(`/api/reviews/admin/all?${params}`)); }
    catch (e: any) { setError(e.message || "Could not load reviews"); }
  }, [page, search]);

  useEffect(() => {
    (async () => {
      await load(1);
      setPage(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function doDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await apiFetch(`/api/reviews/admin/${toDelete.id}`, { method: "DELETE" });
      toast("Review removed");
      setToDelete(null);
      await load(page);
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusy(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-black">Manage Reviews</h1>
      <p className="mt-1 text-sm text-stone-500">Remove abusive or fraudulent reviews. Genuine delivered-order reviews cannot be posted twice.</p>
      <div className="mt-4">
        <label className="block max-w-md"><span className="sr-only">Search reviews</span><input className="input !py-2" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search review text…" /></label>
      </div>
      <div className="mt-5">
        {error ? <ErrorState message={error} retry={() => load(page)} />
          : !data ? <div className="p-8 text-center text-stone-500">Loading reviews…</div>
          : data.items.length ? (
            <>
              <div className="space-y-3">
                {data.items.map((r: any) => (
                  <div key={r.id} className="card flex flex-wrap items-start gap-3 p-5">
                    <div className="min-w-0 flex-1">
                      <Stars value={r.rating} /> <strong className="text-sm">{r.rating}/5</strong>
                      {r.comment && <p className="mt-1 text-sm">“{r.comment}”</p>}
                      <p className="mt-1 text-xs text-stone-400">{r.reviewer?.name || "Buyer"} → seller {r.seller?.name || "—"} · {fmtDate(r.createdAt)}</p>
                    </div>
                    <button className="btn-danger !px-3 !py-1.5 text-xs" onClick={() => setToDelete(r)} aria-label="Remove review"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                  </div>
                ))}
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={(p) => { setPage(p); load(p); }} />
            </>
          ) : <EmptyState title="No reviews found" hint="Community reviews from delivered orders will appear here." />}
      </div>

      {toDelete && (
        <ConfirmDialog title="Remove this review?" message="The review will be permanently deleted. The buyer may be able to review the order again." confirmLabel="Yes, remove review" busy={busy} onCancel={() => setToDelete(null)} onConfirm={doDelete} />
      )}
    </div>
  );
}
