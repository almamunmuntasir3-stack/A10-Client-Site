"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import OrderTable from "@/components/OrderTable";
import { EmptyState, ErrorState, StatCard, StatusBadge } from "@/components/ui";
import { bdt } from "@/lib/market";

export default function UserOverview() {
  const toast = useToast();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  async function load() {
    try {
      setData(await apiFetch("/api/users/me/dashboard"));
    } catch (e: any) {
      setError(e.message || "Could not load dashboard");
    }
  }
  useEffect(() => {
    (async () => { await load(); })();
  }, []);

  async function cancel(id: string) {
    try {
      await apiFetch(`/api/orders/${id}/cancel`, { method: "PATCH", body: {} });
      toast("Order cancelled");
      load();
    } catch (e: any) { toast(e.message, "error"); }
  }

  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <div className="p-10 text-center text-stone-500">Loading…</div>;

  return (
    <div>
      <h1 className="text-2xl font-black">Buyer Overview</h1>
      <p className="mt-1 text-sm text-stone-500">Welcome back, {data.user?.name}. Here&apos;s your marketplace activity.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <StatCard label="Total Orders" value={data.buyer?.totalOrders ?? 0} />
        <StatCard label="Total Spent" value={bdt(data.buyer?.totalSpent ?? 0)} />
        <StatCard label="Wishlist Items" value={data.buyer?.wishlistCount ?? 0} />
      </div>

      <h2 className="mt-10 text-lg font-bold">Recent Orders</h2>
      <div className="mt-3">
        {data.recentOrders?.length ? (
          <OrderTable orders={data.recentOrders} detailBase="/dashboard/user/orders" />
        ) : (
          <EmptyState title="No orders yet" hint="Browse listings and buy your first pre-owned find." />
        )}
      </div>
      {data.recentOrders?.some((o: any) => o.status === "pending" && o.paymentStatus !== "paid") && (
        <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">
          You have unpaid pending orders — open one from <Link href="/dashboard/user/orders" className="font-semibold underline">My Orders</Link> to pay or{" "}
          <button className="font-semibold underline" onClick={() => cancel(data.recentOrders.find((o: any) => o.status === "pending")?.id)}>cancel the latest</button>.
        </p>
      )}

      <h2 className="mt-10 text-lg font-bold">Recent Reviews</h2>
      <div className="mt-3 space-y-3">
        {data.recentReviews?.length ? (
          data.recentReviews.map((r: any) => (
            <div key={r.id} className="card flex items-center gap-3 p-4">
              <StatusBadge status={`${r.rating} ★`} />
              <p className="text-sm">{r.comment || "No comment"}</p>
            </div>
          ))
        ) : (
          <EmptyState title="No reviews yet" hint="Delivered orders can be reviewed from My Orders." />
        )}
      </div>
    </div>
  );
}
