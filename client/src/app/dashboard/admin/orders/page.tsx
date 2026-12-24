"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import OrderTable from "@/components/OrderTable";
import { ConfirmDialog, EmptyState, ErrorState, Pagination, TableSkeleton } from "@/components/ui";
import type { Order, Paged } from "@/lib/market";

export default function AdminOrdersPage() {
  const toast = useToast();
  const [data, setData] = useState<Paged<Order> | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [refundFor, setRefundFor] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (p = page) => {
    const params = new URLSearchParams({ page: String(p), limit: "15" });
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    try { setData(await apiFetch(`/api/orders/admin/all?${params}`)); }
    catch (e: any) { setError(e.message || "Could not load orders"); }
  }, [page, search, status, paymentStatus]);

  useEffect(() => {
    (async () => {
      await load(1);
      setPage(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, paymentStatus]);

  async function refund() {
    if (!refundFor) return;
    setBusy(true);
    try {
      const pays: any = await apiFetch(`/api/payments/order/${refundFor.id}`);
      const paid = (pays.items || []).find((p: any) => p.status === "paid");
      if (!paid) { toast("No paid payment found for this order", "error"); return; }
      await apiFetch(`/api/payments/admin/${paid.id}/refund`, { method: "POST", body: {} });
      toast("Refund processed via Stripe");
      setRefundFor(null);
      await load(page);
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusy(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-black">Manage Orders</h1>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="min-w-0 flex-1 basis-full sm:basis-auto sm:min-w-52"><span className="sr-only">Search orders</span><input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order ID or product…" /></label>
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
        {error ? <ErrorState message={error} retry={() => load(page)} />
          : !data ? <TableSkeleton label="Loading orders…" />
          : data.items.length ? (
            <>
              <OrderTable orders={data.items} detailBase="/dashboard/admin/orders" showBuyer showSeller />
              <div className="mt-3 flex flex-wrap gap-2">
                {data.items.filter((o) => o.paymentStatus === "paid").map((o) => (
                  <button key={o.id} onClick={() => setRefundFor(o)} className="btn-outline">Refund order #{o.id.slice(-8)}</button>
                ))}
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={(p) => { setPage(p); load(p); }} />
            </>
          ) : <EmptyState title="No orders found" hint="Orders will appear here as buyers purchase listings." />}
      </div>

      {refundFor && (
        <ConfirmDialog title="Refund this order?" message={`A Stripe refund will be issued for order #${refundFor.id.slice(-8)} and the order marked refunded. This cannot be undone.`} confirmLabel="Process refund" busy={busy} onCancel={() => setRefundFor(null)} onConfirm={refund} />
      )}
      <p className="mt-4 text-sm text-stone-500">Order details: <Link href="/dashboard/user/orders" className="underline">buyer view</Link> shows the full timeline and payment records for participants.</p>
    </div>
  );
}
