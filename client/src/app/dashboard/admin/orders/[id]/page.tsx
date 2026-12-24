"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ErrorState, StatusBadge, fmtDate } from "@/components/ui";
import { bdt } from "@/lib/market";

export default function AdminOrderDetail() {
  const params = useParams();
  const id = String(params.id);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(`/api/orders/${id}`).then(setOrder).catch((e: any) => setError(e.message || "Could not load order"));
  }, [id]);

  if (error) return <ErrorState message={error} retry={() => window.location.reload()} />;
  if (!order) return <div className="p-10 text-center text-stone-500">Loading order…</div>;
  const addr = typeof order.shippingAddress === "string" ? { address: order.shippingAddress } : order.shippingAddress || {};

  return (
    <div className="max-w-4xl">
      <Link href="/dashboard/admin/orders" className="text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">← All Orders</Link>
      <h1 className="mt-3 text-2xl font-black">Order #{id.slice(-8)}</h1>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="card p-4 text-sm sm:p-5">
          <h2 className="font-bold">Parties</h2>
          <p className="mt-2 break-words">Buyer: <strong>{order.buyer?.name || "—"}</strong> ({order.buyer?.email || ""})</p>
          <p className="break-words">Seller: <strong>{order.seller?.name || "—"}</strong> ({order.seller?.email || ""})</p>
          <p>Product: <Link className="font-semibold text-teal-700 underline dark:text-teal-300" href={`/listings/${order.listingId}`}>{order.listingTitle || order.listingId}</Link></p>
          <p>Amount: <strong>{bdt(order.amount)}</strong></p>
          <div className="mt-2 flex gap-2"><StatusBadge status={order.status} /><StatusBadge status={order.paymentStatus} /></div>
        </div>
        <div className="card p-4 text-sm sm:p-5">
          <h2 className="font-bold">Shipping &amp; timeline</h2>
          <p className="mt-2">{addr.name || ""} {addr.phone || ""}</p>
          <p>{addr.address || "—"}{addr.city ? `, ${addr.city}` : ""}</p>
          <p className="mt-2 text-stone-500">Placed {fmtDate(order.createdAt)} · Updated {fmtDate(order.updatedAt)}</p>
        </div>
      </div>
      {order.payments?.length > 0 && (
        <div className="card mt-4 p-4 sm:p-5">
          <h2 className="font-bold">Payments</h2>
          <ul className="mt-2 space-y-1 font-mono text-xs">
            {order.payments.map((p: any) => <li key={p.id} className="break-all">{p.transactionId} · {bdt(p.amount)} · {p.status}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
