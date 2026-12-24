"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { EmptyState, ErrorState, StatCard } from "@/components/ui";
import { bdt } from "@/lib/market";
import { BadgeCheck, Banknote, CheckCircle2, Clock, Package, ShoppingBag, ShoppingCart, Store, Users } from "lucide-react";

function Bars({ title, rows, valueKey, fmt }: { title: string; rows: any[]; valueKey: string; fmt: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => Number(r[valueKey]) || 0));
  return (
    <div className="card p-5">
      <h2 className="font-bold">{title}</h2>
      {rows.length ? (
        <div className="mt-4 flex h-40 items-end gap-1.5" role="img" aria-label={`${title} chart`}>
          {rows.map((r) => (
            <div key={r.month} className="flex flex-1 flex-col items-center gap-1" title={`${r.month}: ${fmt(Number(r[valueKey]) || 0)}`}>
              <div className="w-full rounded-t-lg bg-teal-600 transition-all" style={{ height: `${Math.max(4, ((Number(r[valueKey]) || 0) / max) * 100)}%` }} />
              <span className="text-[10px] text-stone-400">{String(r.month).slice(2)}</span>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No data in the last 12 months yet." />
      )}
    </div>
  );
}

export default function AdminOverview() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  async function load() {
    try { setData(await apiFetch("/api/admin/stats")); }
    catch (e: any) { setError(e.message || "Could not load admin stats"); }
  }
  useEffect(() => {
    (async () => { await load(); })();
  }, []);

  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <div className="p-10 text-center text-stone-500">Loading admin overview…</div>;
  const t = data.totals;

  return (
    <div>
      <h1 className="text-2xl font-black">Admin Overview</h1>
      <p className="mt-1 text-sm text-stone-500">Platform health, computed with MongoDB aggregation pipelines.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Total Users" value={t.users} icon={<Users className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Total Sellers" value={t.sellers} hint={`${t.pendingSellers} pending · ${t.approvedSellers} approved · ${t.rejectedSellers} rejected`} icon={<Store className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Pending Sellers" value={t.pendingSellers} icon={<Clock className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Approved Sellers" value={t.approvedSellers} icon={<BadgeCheck className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Total Listings" value={t.listings} icon={<Package className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Active Listings" value={t.activeListings} hint={`${t.pendingListings} pending · ${t.rejectedListings} rejected`} icon={<CheckCircle2 className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Pending Listings" value={t.pendingListings} icon={<Clock className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Sold Listings" value={t.soldListings} icon={<ShoppingBag className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Total Orders" value={t.orders} icon={<ShoppingCart className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Total Revenue" value={bdt(t.revenue)} hint="Verified paid payments" icon={<Banknote className="h-4.5 w-4.5" aria-hidden />} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Bars title="Monthly Revenue (paid)" rows={data.monthlyRevenue} valueKey="revenue" fmt={(n) => bdt(n)} />
        <Bars title="Monthly Orders" rows={data.monthlyOrders} valueKey="orders" fmt={(n) => String(n)} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-bold">Popular Categories</h2>
          {data.popularCategories?.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {data.popularCategories.map((c: any) => (
                <li key={c.categoryId} className="flex items-center justify-between border-b border-teal-50 pb-2 last:border-0 dark:border-teal-950">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-stone-500">{c.listings} listings · {c.views} views</span>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No listing data yet." />}
        </div>
        <div className="card p-5">
          <h2 className="font-bold">Listing Status Distribution</h2>
          {data.listingStatusDistribution?.length ? (
            <ul className="mt-3 space-y-2 text-sm capitalize">
              {data.listingStatusDistribution.map((s: any) => (
                <li key={s._id} className="flex justify-between border-b border-teal-50 pb-2 last:border-0 dark:border-teal-950"><span>{s._id}</span><strong>{s.count}</strong></li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No listings yet." />
          )}
          {!!data.sellerApprovalTrend?.length && (
            <>
              <h3 className="mt-5 font-bold">Seller Approval Trend</h3>
              <ul className="mt-2 space-y-1 text-sm text-stone-500">
                {data.sellerApprovalTrend.slice(-6).map((s: any) => (
                  <li key={s.month}>{s.month}: {s.approved} approved · {s.rejected} rejected</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
