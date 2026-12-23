"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { ConfirmDialog, EmptyState, ErrorState, Pagination, StatusBadge } from "@/components/ui";
import { bdt, type Listing, type Paged } from "@/lib/market";

export default function SellerListingsPage() {
  const toast = useToast();
  const [data, setData] = useState<Paged<Listing> | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState<Listing | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (p = page) => {
    const params = new URLSearchParams({ page: String(p), limit: "15" });
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    try { setData(await apiFetch(`/api/listings/mine?${params}`)); }
    catch (e: any) { setError(e.message || "Could not load listings"); }
  }, [page, search, status]);

  useEffect(() => {
    (async () => {
      await load(1);
      setPage(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status]);

  async function doDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await apiFetch(`/api/listings/${toDelete.id}`, { method: "DELETE" });
      toast("Listing deleted. Past orders are preserved.");
      setToDelete(null);
      await load(page);
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusy(false); }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-black">My Listings</h1>
        <Link href="/dashboard/seller/listings/create" className="btn-primary ml-auto !py-2">+ Create Listing</Link>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="min-w-56 flex-1"><span className="sr-only">Search listings</span><input className="input !py-2" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your listings…" /></label>
        <label><span className="sr-only">Status</span>
          <select className="input !w-auto !py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="approved">Approved (active)</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
          </select>
        </label>
      </div>

      <div className="mt-5">
        {error ? (
          <ErrorState message={error} retry={() => load(page)} />
        ) : !data ? (
          <div className="p-8 text-center text-stone-500">Loading listings…</div>
        ) : data.items.length ? (
          <>
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead><tr className="border-b border-teal-100 text-stone-500 dark:border-teal-950">
                  <th className="px-4 py-3 font-medium">Listing</th><th className="px-4 py-3 font-medium">Price</th><th className="px-4 py-3 font-medium">Category</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Views</th><th className="px-4 py-3 font-medium">Featured</th><th className="px-4 py-3 font-medium">Actions</th>
                </tr></thead>
                <tbody>
                  {data.items.map((l) => (
                    <tr key={l.id} className="border-b border-teal-50 last:border-0 dark:border-teal-950/60">
                      <td className="px-4 py-3"><span className="flex items-center gap-3">{l.images?.[0] ? <img src={l.images[0]} alt="" className="h-10 w-14 rounded-lg object-cover" /> : null}<span><span className="block font-semibold">{l.title}</span><span className="text-xs text-stone-400">{l.location}</span></span></span></td>
                      <td className="px-4 py-3 font-semibold">{bdt(l.price)}</td>
                      <td className="px-4 py-3">{l.categoryName || "—"}</td>
                      <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                      <td className="px-4 py-3"><span className="inline-flex items-center gap-1"><Eye className="h-4 w-4" aria-hidden />{l.views || 0}</span></td>
                      <td className="px-4 py-3">{l.isFeatured ? "Yes" : "—"}</td>
                      <td className="px-4 py-3">
                        <span className="flex gap-1">
                          <Link href={`/listings/${l.id}`} className="btn-outline !px-3 !py-1.5 text-xs" aria-label={`View ${l.title}`}><Eye className="h-3.5 w-3.5" /></Link>
                          <Link href={`/dashboard/seller/listings/${l.id}/edit`} className="btn-outline !px-3 !py-1.5 text-xs" aria-label={`Edit ${l.title}`}><Pencil className="h-3.5 w-3.5" /></Link>
                          <button onClick={() => setToDelete(l)} className="btn-danger !px-3 !py-1.5 text-xs" aria-label={`Delete ${l.title}`}><Trash2 className="h-3.5 w-3.5" /></button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={(p) => { setPage(p); load(p); }} />
          </>
        ) : (
          <EmptyState title="No listings yet" hint="Create your first listing — it will need admin approval before going public." />
        )}
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Delete this listing?"
          message={`"${toDelete.title}" will be removed from the marketplace. Orders already placed for it are kept as history.`}
          confirmLabel="Yes, delete listing"
          busy={busy}
          onCancel={() => setToDelete(null)}
          onConfirm={doDelete}
        />
      )}
    </div>
  );
}
