"use client";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import OrderTable from "@/components/OrderTable";
import { EmptyState, ErrorState, Pagination, TableSkeleton } from "@/components/ui";
import type { Order, Paged } from "@/lib/market";

export default function SellerOrdersPage() {
  const toast = useToast();
  const [data, setData] = useState<Paged<Order> | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async (p = page) => {
    const params = new URLSearchParams({ page: String(p), limit: "15" });
    if (status) params.set("status", status);
    try { setData(await apiFetch(`/api/orders/incoming?${params}`)); }
    catch (e: any) { setError(e.message || "Could not load orders"); }
  }, [page, status]);

  useEffect(() => {
    (async () => {
      await load(1);
      setPage(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function ship(id: string) {
    setBusyId(id);
    try {
      await apiFetch(`/api/orders/${id}/status`, { method: "PATCH", body: { status: "shipped" } });
      toast("Order marked as shipped");
      await load(page);
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusyId(""); }
  }

  return (
    <div>
      <h1 className="text-2xl font-black">Seller Orders</h1>
      <p className="mt-1 text-sm text-stone-500">Orders for your listings. Ship paid, confirmed orders from the order details.</p>
      <div className="mt-4">
        <label className="block w-full sm:inline-block sm:w-auto"><span className="sr-only">Order status</span>
          <select className="input sm:!w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-5">
        {error ? (
          <ErrorState message={error} retry={() => load(page)} />
        ) : !data ? (
          <TableSkeleton label="Loading orders…" />
        ) : data.items.length ? (
          <>
            <OrderTable orders={data.items} detailBase="/dashboard/seller/orders" showBuyer />
            <div className="mt-4 flex flex-wrap gap-2">
              {data.items.filter((o) => o.status === "confirmed" && o.paymentStatus === "paid").map((o) => (
                <button key={o.id} onClick={() => ship(o.id)} disabled={busyId === o.id} className="btn-primary max-w-full">
                  <span className="truncate">{busyId === o.id ? "Shipping…" : `Mark ${o.listingTitle || "item"} shipped`}</span>
                </button>
              ))}
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={(p) => { setPage(p); load(p); }} />
          </>
        ) : (
          <EmptyState title="No orders received yet" hint="Paid orders for your listings will appear here." />
        )}
      </div>
    </div>
  );
}
