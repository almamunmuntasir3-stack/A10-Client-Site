"use client";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import OrderTable from "@/components/OrderTable";
import { EmptyState, ErrorState, Pagination } from "@/components/ui";
import type { Order, Paged } from "@/lib/market";

export default function MyOrdersPage() {
  const [data, setData] = useState<Paged<Order> | null>(null);
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  const load = useCallback(async (p = page) => {
    const params = new URLSearchParams({ page: String(p), limit: "15" });
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    try {
      setData(await apiFetch(`/api/orders/mine?${params}`));
    } catch (e: any) { setError(e.message || "Could not load orders"); }
  }, [page, status, paymentStatus]);

  useEffect(() => {
    (async () => {
      await load(1);
      setPage(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, paymentStatus]);

  return (
    <div>
      <h1 className="text-2xl font-black">My Orders</h1>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="w-full sm:w-auto"><span className="sr-only">Order status</span>
          <select className="input sm:!w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All order statuses</option>
            {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
        </label>
        <label className="w-full sm:w-auto"><span className="sr-only">Payment status</span>
          <select className="input sm:!w-auto" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
            <option value="">All payment statuses</option>
            {["unpaid", "paid", "failed", "refunded"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-5">
        {error ? (
          <ErrorState message={error} retry={() => load(page)} />
        ) : !data ? (
          <div className="p-8 text-center text-stone-500">Loading orders…</div>
        ) : data.items.length ? (
          <>
            <OrderTable orders={data.items} detailBase="/dashboard/user/orders" />
            <Pagination page={data.page} pages={data.pages} onChange={(p) => { setPage(p); load(p); }} />
          </>
        ) : (
          <EmptyState title="No orders found" hint="Orders you place will appear here with payment and delivery status." />
        )}
      </div>
    </div>
  );
}
