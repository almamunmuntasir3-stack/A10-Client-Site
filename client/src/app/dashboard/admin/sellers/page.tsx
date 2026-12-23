"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { ConfirmDialog, EmptyState, ErrorState, StatusBadge, fmtDate } from "@/components/ui";
import { bdt } from "@/lib/market";

export default function AdminSellersPage() {
  const toast = useToast();
  const [tab, setTab] = useState<"applications" | "sellers">("applications");
  const [apps, setApps] = useState<any[] | null>(null);
  const [sellers, setSellers] = useState<any[] | null>(null);
  const [appStatus, setAppStatus] = useState("pending");
  const [sellerStatus, setSellerStatus] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState<{ app: any; status: "approved" | "rejected" } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadApps = useCallback(async () => {
    const params = appStatus ? `?status=${appStatus}` : "";
    const d = await apiFetch(`/api/users/admin/seller-applications${params}`);
    setApps(d.items || []);
  }, [appStatus]);

  const loadSellers = useCallback(async () => {
    const params = sellerStatus ? `?status=${sellerStatus}` : "";
    const d = await apiFetch(`/api/users/admin/sellers${params}`);
    setSellers(d.items || []);
  }, [sellerStatus]);

  useEffect(() => {
    (async () => {
      await Promise.all([loadApps(), loadSellers()]).catch((e: any) => setError(e.message || "Could not load sellers"));
    })();
  }, [loadApps, loadSellers]);

  async function review() {
    if (!pending) return;
    setBusy(true);
    try {
      await apiFetch(`/api/users/admin/seller-applications/${pending.app.id}`, { method: "PATCH", body: { status: pending.status } });
      toast(`Application ${pending.status}`);
      setPending(null);
      await Promise.all([loadApps(), loadSellers()]);
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusy(false); }
  }

  async function toggleBan(u: any) {
    try {
      await apiFetch(`/api/users/admin/${u.id}/ban`, { method: "PATCH", body: { isBanned: !u.isBanned } });
      toast(u.isBanned ? "Seller unbanned" : "Seller banned");
      await loadSellers();
    } catch (e: any) { toast(e.message, "error"); }
  }

  if (error) return <ErrorState message={error} retry={() => window.location.reload()} />;

  return (
    <div>
      <h1 className="text-2xl font-black">Manage Sellers</h1>
      <div className="mt-4 flex gap-2" role="tablist" aria-label="Seller sections">
        <button role="tab" aria-selected={tab === "applications"} onClick={() => setTab("applications")} className={tab === "applications" ? "btn-primary !py-2" : "btn-outline !py-2"}>Seller Applications</button>
        <button role="tab" aria-selected={tab === "sellers"} onClick={() => setTab("sellers")} className={tab === "sellers" ? "btn-primary !py-2" : "btn-outline !py-2"}>Sellers</button>
      </div>

      {tab === "applications" ? (
        <div className="mt-5">
          <label><span className="sr-only">Application status</span>
            <select className="input !w-auto !py-2" value={appStatus} onChange={(e) => setAppStatus(e.target.value)}>
              <option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="">All</option>
            </select>
          </label>
          <div className="mt-4 space-y-3">
            {!apps ? <div className="p-8 text-center text-stone-500">Loading applications…</div>
              : apps.length ? apps.map((a) => (
                <div key={a.id} className="card p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold">{a.businessName}</h2>
                    <StatusBadge status={a.status} />
                    <span className="text-sm text-stone-500">{a.user?.name} · {a.user?.email}</span>
                  </div>
                  {a.businessDescription && <p className="mt-2 text-sm">{a.businessDescription}</p>}
                  <p className="mt-1 text-xs text-stone-400">Applied {fmtDate(a.createdAt)}{a.reviewedAt ? ` · Reviewed ${fmtDate(a.reviewedAt)}` : ""}</p>
                  {a.nidOrDocument && <a href={a.nidOrDocument} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-semibold text-teal-700 underline dark:text-teal-300">View NID/document</a>}
                  {a.status === "pending" && (
                    <div className="mt-3 flex gap-2">
                      <button className="btn-primary !py-2 text-xs" onClick={() => setPending({ app: a, status: "approved" })}>Approve seller</button>
                      <button className="btn-danger !py-2 text-xs" onClick={() => setPending({ app: a, status: "rejected" })}>Reject</button>
                    </div>
                  )}
                </div>
              )) : <EmptyState title="No applications in this filter" hint="New seller applications will show up here for review." />}
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <label><span className="sr-only">Seller status</span>
            <select className="input !w-auto !py-2" value={sellerStatus} onChange={(e) => setSellerStatus(e.target.value)}>
              <option value="">All sellers</option><option value="approved">Approved</option><option value="pending">Pending</option><option value="rejected">Rejected</option>
            </select>
          </label>
          <div className="card mt-4 overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead><tr className="border-b border-teal-100 text-stone-500 dark:border-teal-950"><th className="px-4 py-3 font-medium">Seller</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Listings</th><th className="px-4 py-3 font-medium">Orders</th><th className="px-4 py-3 font-medium">Revenue</th><th className="px-4 py-3 font-medium">Actions</th></tr></thead>
              <tbody>
                {(sellers || []).map((s) => (
                  <tr key={s.id} className="border-b border-teal-50 last:border-0 dark:border-teal-950/60">
                    <td className="px-4 py-3"><strong>{s.name}</strong><span className="block text-xs text-stone-400">{s.email}{s.businessName ? ` · ${s.businessName}` : ""}</span></td>
                    <td className="px-4 py-3"><StatusBadge status={s.sellerStatus || "approved"} />{s.isBanned && <span className="badge ml-1 bg-red-600 text-white">Banned</span>}</td>
                    <td className="px-4 py-3">{s.listingCount}</td>
                    <td className="px-4 py-3">{s.orderCount}</td>
                    <td className="px-4 py-3 font-semibold">{bdt(s.revenue)}</td>
                    <td className="px-4 py-3">
                      <span className="flex gap-1">
                        <Link href={`/dashboard/admin/listings?seller=${s.id}`} className="btn-outline !px-3 !py-1.5 text-xs">Listings</Link>
                        <button className={s.isBanned ? "btn-outline !px-3 !py-1.5 text-xs" : "btn-danger !px-3 !py-1.5 text-xs"} onClick={() => toggleBan(s)}>{s.isBanned ? "Unban" : "Ban"}</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sellers && sellers.length === 0 && <p className="p-6 text-center text-sm text-stone-500">No sellers in this filter.</p>}
          </div>
        </div>
      )}

      {pending && (
        <ConfirmDialog
          title={pending.status === "approved" ? "Approve this seller?" : "Reject this seller application?"}
          message={`${pending.app.businessName} (${pending.app.user?.name || ""}) will ${pending.status === "approved" ? "gain full seller access immediately" : "remain a normal buyer account"}.`}
          confirmLabel={pending.status === "approved" ? "Approve seller" : "Reject application"}
          busy={busy}
          onCancel={() => setPending(null)}
          onConfirm={review}
        />
      )}
    </div>
  );
}
