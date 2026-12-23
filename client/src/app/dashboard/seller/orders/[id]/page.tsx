"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Truck, Check } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { ErrorState, StatusBadge, fmtDate } from "@/components/ui";
import { bdt } from "@/lib/market";

export default function SellerOrderDetail() {
  const params = useParams();
  const id = String(params.id);
  const toast = useToast();
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setOrder(await apiFetch(`/api/orders/${id}`)); setError(""); }
    catch (e: any) { setError(e.message || "Could not load order"); }
  }, [id]);
  useEffect(() => {
    (async () => { await load(); })();
  }, [load]);

  async function act(status: string, msg: string) {
    setBusy(true);
    try {
      await apiFetch(`/api/orders/${id}/status`, { method: "PATCH", body: { status } });
      toast(msg);
      await load();
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusy(false); }
  }

  if (error) return <ErrorState message={error} retry={load} />;
  if (!order) return <div className="p-10 text-center text-stone-500">Loading order…</div>;
  const addr = typeof order.shippingAddress === "string" ? { address: order.shippingAddress } : order.shippingAddress || {};

  return (
    <div className="max-w-4xl">
      <Link href="/dashboard/seller/orders" className="text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">← Seller Orders</Link>
      <h1 className="mt-3 text-2xl font-black">Order #{id.slice(-8)}</h1>
      <p className="mt-1 text-sm text-stone-500">Placed {fmtDate(order.createdAt)}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-bold">Buyer &amp; fulfillment</h2>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex gap-2"><dt className="w-24 text-stone-500">Buyer</dt><dd className="font-semibold">{order.buyer?.name || "—"}</dd></div>
            <div className="flex gap-2"><dt className="w-24 text-stone-500">Email</dt><dd>{order.buyer?.email || "—"}</dd></div>
            <div className="flex gap-2"><dt className="w-24 text-stone-500">Phone</dt><dd>{order.buyer?.phone || addr.phone || "—"}</dd></div>
            <div className="flex gap-2"><dt className="w-24 text-stone-500">Ship to</dt><dd>{addr.name ? `${addr.name}, ` : ""}{addr.address || "—"}{addr.city ? `, ${addr.city}` : ""}{addr.postalCode ? ` ${addr.postalCode}` : ""}</dd></div>
            {addr.notes && <div className="flex gap-2"><dt className="w-24 text-stone-500">Notes</dt><dd>{addr.notes}</dd></div>}
          </dl>
        </div>
        <div className="card p-5">
          <h2 className="font-bold">Item &amp; payment</h2>
          <div className="mt-3 flex items-center gap-3">
            {order.listingImage && <img src={order.listingImage} alt="" className="h-14 w-16 rounded-xl object-cover" />}
            <div><Link href={`/listings/${order.listingId}`} className="font-semibold hover:underline">{order.listingTitle || "Product"}</Link><p className="text-sm text-stone-500">{bdt(order.amount)}</p></div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2"><StatusBadge status={order.status} /><StatusBadge status={order.paymentStatus} /></div>
          {order.payments?.length > 0 && <p className="mt-3 font-mono text-xs text-stone-500">Txn: {order.payments[0].transactionId}</p>}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {order.status === "confirmed" && order.paymentStatus === "paid" && (
          <button onClick={() => act("shipped", "Order marked as shipped")} className="btn-primary !py-3" disabled={busy}><Truck className="h-4 w-4" aria-hidden /> Mark as Shipped</button>
        )}
        {order.status === "shipped" && (
          <button onClick={() => act("delivered", "Marked as delivered")} className="btn-outline !py-3" disabled={busy}><Check className="h-4 w-4" aria-hidden /> Mark as Delivered</button>
        )}
        {(order.status === "pending" || order.status === "confirmed") && order.paymentStatus !== "paid" && (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">Waiting for the buyer&apos;s verified payment before this order can ship.</p>
        )}
      </div>
    </div>
  );
}
