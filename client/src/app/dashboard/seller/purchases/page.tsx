"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import OrderTable from "@/components/OrderTable";
import { EmptyState, ErrorState } from "@/components/ui";
import type { Order } from "@/lib/market";

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");

  async function load() {
    try {
      const d = await apiFetch("/api/orders/mine?limit=50");
      setOrders(d.items || []);
    } catch (e: any) { setError(e.message || "Could not load purchases"); }
  }
  useEffect(() => {
    (async () => { await load(); })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-black">My Purchases</h1>
      <p className="mt-1 text-sm text-stone-500">As a seller you can also buy from other community members.</p>
      <div className="mt-5">
        {error ? (
          <ErrorState message={error} retry={load} />
        ) : !orders ? (
          <div className="p-8 text-center text-stone-500">Loading purchases…</div>
        ) : orders.length ? (
          <OrderTable orders={orders} detailBase="/dashboard/user/orders" showSeller />
        ) : (
          <EmptyState title="No purchases yet" hint="Browse listings — purchases appear here just like buyer orders." />
        )}
      </div>
    </div>
  );
}
