"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useMe } from "@/lib/useMe";
import OrderTable from "@/components/OrderTable";
import { EmptyState, ErrorState, StatCard, StatusBadge } from "@/components/ui";
import { bdt } from "@/lib/market";
import { BadgeCheck, Banknote, CheckCircle2, Clock, CreditCard, Package, ShoppingBag, Truck } from "lucide-react";

export default function SellerOverview() {
  const { me } = useMe();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  async function load() {
    try { setData(await apiFetch("/api/users/me/dashboard")); }
    catch (e: any) { setError(e.message || "Could not load seller dashboard"); }
  }
  useEffect(() => {
    (async () => { await load(); })();
  }, []);

  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <div className="p-10 text-center text-stone-500">Loading…</div>;
  const s = data.seller || {};

  if (me?.sellerStatus && me.sellerStatus !== "approved") {
    return (
      <div className="card max-w-2xl p-6">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-black">Seller application</h1>
          <StatusBadge status={me.sellerStatus} />
        </div>
        <p className="mt-3 text-sm leading-relaxed text-stone-500">
          {me.sellerStatus === "pending"
            ? "Thanks for applying! An admin is reviewing your seller application. You'll be able to create listings as soon as it's approved. Meanwhile you can still buy from the marketplace."
            : "Your seller application was rejected. Please review the requirements and re-apply, or update your details and contact support."}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/dashboard/user/become-seller" className="btn-primary !py-2.5">View application</Link>
          <Link href="/dashboard/seller/purchases" className="btn-outline !py-2.5">My Purchases</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-black">Seller Overview</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Total Listings" value={s.totalListings ?? 0} icon={<Package className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Active Listings" value={s.activeListings ?? 0} icon={<BadgeCheck className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Pending Listings" value={s.pendingListings ?? 0} icon={<Clock className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Sold Listings" value={s.soldListings ?? 0} icon={<CheckCircle2 className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Orders Received" value={s.totalOrders ?? 0} icon={<ShoppingBag className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Total Revenue" value={bdt(s.revenue ?? 0)} icon={<Banknote className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Pending Shipments" value={s.pendingShipments ?? 0} hint="Paid & confirmed, awaiting shipment" icon={<Truck className="h-4.5 w-4.5" aria-hidden />} />
        <StatCard label="Paid Orders" value={s.paidOrders ?? 0} icon={<CreditCard className="h-4.5 w-4.5" aria-hidden />} />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/dashboard/seller/listings/create" className="btn-primary !py-2.5">Create Listing</Link>
        <Link href="/dashboard/seller/orders" className="btn-outline !py-2.5">View Orders</Link>
      </div>

      <h2 className="mt-10 text-lg font-bold">Recent Orders</h2>
      <div className="mt-3">
        {data.recentOrders?.length ? (
          <p className="mb-3 text-sm text-stone-500">Purchases you made as a buyer. Orders from your buyers are under <Link href="/dashboard/seller/orders" className="font-semibold text-teal-700 underline dark:text-teal-300">Seller Orders</Link>.</p>
        ) : null}
        <SellerRecent />
      </div>
    </div>
  );
}

function SellerRecent() {
  const [orders, setOrders] = useState<any[] | null>(null);
  useEffect(() => {
    apiFetch("/api/orders/incoming?limit=5").then((d: any) => setOrders(d.items || [])).catch(() => setOrders([]));
  }, []);
  if (!orders) return <div className="p-6 text-center text-stone-500">Loading recent orders…</div>;
  if (!orders.length) return <EmptyState title="No orders received yet" hint="When buyers purchase your approved listings, orders appear here." />;
  return <OrderTable orders={orders} detailBase="/dashboard/seller/orders" showBuyer />;
}
