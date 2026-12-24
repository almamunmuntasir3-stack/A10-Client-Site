"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { ConfirmDialog, EmptyState, ErrorState, Pagination, StatusBadge, TableSkeleton } from "@/components/ui";
import { bdt, type Listing, type Paged } from "@/lib/market";

function Inner() {
  const toast = useToast();
  const sp = useSearchParams();
  const sellerId = sp.get("seller") || "";
  const [data, setData] = useState<Paged<Listing> | null>(null);
  const [search, setSearch] = useState(sp.get("search") || "");
  const [status, setStatus] = useState(sp.get("status") || (sp.get("seller") ? "" : "pending"));
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [toDelete, setToDelete] = useState<Listing | null>(null);

  const load = useCallback(async (p = page) => {
    const params = new URLSearchParams({ page: String(p), limit: "15" });
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (sellerId) params.set("sellerId", sellerId);
    try { setData(await apiFetch(`/api/listings/admin/all?${params}`)); }
    catch (e: any) { setError(e.message || "Could not load listings"); }
  }, [page, search, status, sellerId]);

  useEffect(() => {
    (async () => {
      await load(1);
      setPage(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status]);

  async function act(id: string, path: string, body: any, msg: string) {
    setBusyId(id);
    try {
      await apiFetch(path, { method: "PATCH", body });
      toast(msg);
      await load(page);
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusyId(""); }
  }

  async function doDelete() {
    if (!toDelete) return;
    setBusyId(toDelete.id);
    try {
      await apiFetch(`/api/listings/${toDelete.id}`, { method: "DELETE" });
      toast("Listing removed");
      setToDelete(null);
      await load(page);
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusyId(""); }
  }

  return (
    <div>
      <h1 className="text-2xl font-black">Manage Listings</h1>
      <p className="mt-1 text-sm text-stone-500">Approve, reject, feature or remove marketplace listings.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="min-w-0 flex-1 basis-full sm:basis-auto sm:min-w-52"><span className="sr-only">Search listings</span><input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, description, location…" /></label>
        <label className="w-full sm:w-auto"><span className="sr-only">Status</span>
          <select className="input sm:!w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option><option value="approved">Approved (active)</option><option value="rejected">Rejected</option><option value="sold">Sold</option>
          </select>
        </label>
      </div>

      <div className="mt-5">
        {error ? <ErrorState message={error} retry={() => load(page)} />
          : !data ? <TableSkeleton label="Loading listings…" />
          : data.items.length ? (
            <>
              {/* Mobile: one card per listing */}
              <div className="space-y-3 md:hidden">
                {data.items.map((l) => (
                  <article key={l.id} className="card p-4">
                    <div className="flex items-center gap-3">
                      {l.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={l.images[0]} alt="" className="h-14 w-16 shrink-0 rounded-xl object-cover" />
                      ) : null}
                      <div className="min-w-0">
                        <Link href={`/listings/${l.id}`} className="line-clamp-2 font-semibold hover:underline">{l.title}</Link>
                        <p className="mt-0.5 truncate text-xs text-stone-500 dark:text-stone-400">{l.categoryName} · {l.location}</p>
                        <p className="truncate text-xs text-stone-500 dark:text-stone-400">Seller: {l.seller?.name || "—"}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <p className="font-black text-teal-800 dark:text-teal-200">{bdt(l.price)}</p>
                      <StatusBadge status={l.status} />
                      {l.isFeatured && <span className="badge bg-teal-700 text-white">Featured</span>}
                      <span className="text-xs text-stone-500 dark:text-stone-400">Views: {l.views || 0}</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button disabled={busyId === l.id} className="btn-primary" onClick={() => act(l.id, `/api/listings/admin/${l.id}/status`, { status: "approved" }, "Listing approved")}>Approve</button>
                      <button disabled={busyId === l.id} className="btn-outline" onClick={() => act(l.id, `/api/listings/admin/${l.id}/status`, { status: "rejected" }, "Listing rejected")}>Reject</button>
                      <button disabled={busyId === l.id} className="btn-outline" onClick={() => act(l.id, `/api/listings/admin/${l.id}/feature`, { isFeatured: !l.isFeatured }, l.isFeatured ? "Removed from featured" : "Marked featured")}>{l.isFeatured ? "Unfeature" : "Feature"}</button>
                      <button disabled={busyId === l.id} className="btn-danger" onClick={() => setToDelete(l)}>Remove</button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="table-wrap hidden md:block">
                <table className="table min-w-[820px]">
                  <thead><tr className="border-b border-teal-100 text-stone-500 dark:border-teal-950"><th className="px-4 py-3 font-medium">Listing</th><th className="px-4 py-3 font-medium">Seller</th><th className="px-4 py-3 font-medium">Price</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Views</th><th className="px-4 py-3 font-medium">Actions</th></tr></thead>
                  <tbody>
                    {data.items.map((l) => (
                      <tr key={l.id} className="border-b border-teal-50 last:border-0 dark:border-teal-950/60">
                        <td className="px-4 py-3"><span className="flex items-center gap-2">{l.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={l.images[0]} alt="" className="h-10 w-14 rounded-lg object-cover" />
                        ) : null}<span><Link href={`/listings/${l.id}`} className="font-semibold hover:underline">{l.title}</Link><span className="block text-xs text-stone-400">{l.categoryName} · {l.location}</span></span></span></td>
                        <td className="px-4 py-3">{l.seller?.name || "—"}</td>
                        <td className="px-4 py-3 font-semibold">{bdt(l.price)}</td>
                        <td className="px-4 py-3"><StatusBadge status={l.status} />{l.isFeatured && <span className="badge ml-1 bg-teal-700 text-white">Featured</span>}</td>
                        <td className="px-4 py-3">{l.views || 0}</td>
                        <td className="px-4 py-3">
                          <span className="flex flex-wrap gap-1">
                            <button disabled={busyId === l.id} className="btn-primary !px-3" onClick={() => act(l.id, `/api/listings/admin/${l.id}/status`, { status: "approved" }, "Listing approved")}>Approve</button>
                            <button disabled={busyId === l.id} className="btn-outline !px-3" onClick={() => act(l.id, `/api/listings/admin/${l.id}/status`, { status: "rejected" }, "Listing rejected")}>Reject</button>
                            <button disabled={busyId === l.id} className="btn-outline !px-3" onClick={() => act(l.id, `/api/listings/admin/${l.id}/feature`, { isFeatured: !l.isFeatured }, l.isFeatured ? "Removed from featured" : "Marked featured")}>{l.isFeatured ? "Unfeature" : "Feature"}</button>
                            <button disabled={busyId === l.id} className="btn-danger !px-3" onClick={() => setToDelete(l)}>Remove</button>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={(p) => { setPage(p); load(p); }} />
            </>
          ) : <EmptyState title="No listings in this filter" hint="Pending seller submissions will appear here for moderation." />}
      </div>

      {toDelete && (
        <ConfirmDialog title="Remove this listing?" message={`"${toDelete.title}" will be permanently removed from the marketplace. Existing orders keep their history.`} confirmLabel="Yes, remove listing" busy={busyId === toDelete.id} onCancel={() => setToDelete(null)} onConfirm={doDelete} />
      )}
    </div>
  );
}

export default function AdminListingsPage() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
