"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { ConfirmDialog, EmptyState, ErrorState, Pagination, StatusBadge, TableSkeleton } from "@/components/ui";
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
        <label className="min-w-0 flex-1 basis-full sm:basis-auto"><span className="sr-only">Search listings</span><input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your listings…" /></label>
        <label className="w-full sm:w-auto"><span className="sr-only">Status</span>
          <select className="input sm:!w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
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
          <TableSkeleton label="Loading listings…" />
        ) : data.items.length ? (
          <>
            {/* Mobile: one card per listing */}
            <div className="space-y-3 md:hidden">
              {data.items.map((l) => (
                <article key={l.id} className="card p-4">
                  <div className="flex items-center gap-3">
                    {l.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={l.images[0]} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-lg font-black text-teal-700 dark:bg-teal-950">{l.title?.[0]?.toUpperCase()}</span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-semibold">{l.title}</p>
                      <p className="mt-0.5 truncate text-xs text-stone-500 dark:text-stone-400">{l.location} · {l.categoryName || "—"}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <p className="font-black text-teal-800 dark:text-teal-200">{bdt(l.price)}</p>
                    <StatusBadge status={l.status} />
                    <span className="inline-flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400"><Eye className="h-4 w-4" aria-hidden />{l.views || 0}</span>
                    <span className="text-xs text-stone-500 dark:text-stone-400">Featured: {l.isFeatured ? "Yes" : "—"}</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Link href={`/listings/${l.id}`} className="btn-outline flex-1 !px-3" aria-label={`View ${l.title}`}><Eye className="h-4.5 w-4.5" aria-hidden /></Link>
                    <Link href={`/dashboard/seller/listings/${l.id}/edit`} className="btn-outline flex-1 !px-3" aria-label={`Edit ${l.title}`}><Pencil className="h-4.5 w-4.5" aria-hidden /></Link>
                    <button onClick={() => setToDelete(l)} className="btn-danger flex-1 !px-3" aria-label={`Delete ${l.title}`}><Trash2 className="h-4.5 w-4.5" aria-hidden /></button>
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop/tablet: table */}
            <div className="table-wrap hidden md:block">
              <table className="table min-w-[720px]">
                <thead><tr>
                  <th>Listing</th><th>Price</th><th>Category</th><th>Status</th><th>Views</th><th>Featured</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {data.items.map((l) => (
                    <tr key={l.id}>
                      <td><span className="flex items-center gap-3">{l.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={l.images[0]} alt="" className="h-10 w-14 rounded-lg object-cover" />
                      ) : null}<span><span className="block font-semibold">{l.title}</span><span className="text-xs text-stone-400">{l.location}</span></span></span></td>
                      <td className="font-semibold">{bdt(l.price)}</td>
                      <td>{l.categoryName || "—"}</td>
                      <td><StatusBadge status={l.status} /></td>
                      <td><span className="inline-flex items-center gap-1"><Eye className="h-4 w-4" aria-hidden />{l.views || 0}</span></td>
                      <td>{l.isFeatured ? "Yes" : "—"}</td>
                      <td>
                        <span className="flex gap-1">
                          <Link href={`/listings/${l.id}`} className="btn-outline !px-3" aria-label={`View ${l.title}`}><Eye className="h-4 w-4" aria-hidden /></Link>
                          <Link href={`/dashboard/seller/listings/${l.id}/edit`} className="btn-outline !px-3" aria-label={`Edit ${l.title}`}><Pencil className="h-4 w-4" aria-hidden /></Link>
                          <button onClick={() => setToDelete(l)} className="btn-danger !px-3" aria-label={`Delete ${l.title}`}><Trash2 className="h-4 w-4" aria-hidden /></button>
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
