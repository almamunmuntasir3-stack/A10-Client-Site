"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { CreditCard, Truck, Check, Package, Star } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { ConfirmDialog, ErrorState, Stars, StatusBadge, fmtDate as fmtDateSafe } from "@/components/ui";
import { bdt } from "@/lib/market";

const TIMELINE = ["pending", "confirmed", "shipped", "delivered"];

export default function OrderDetailPage() {
  return <Inner />;
}

function Inner() {
  const params = useParams();
  const id = String(params.id);
  const router = useRouter();
  const sp = useSearchParams();
  const toast = useToast();
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = useCallback(async () => {
    try {
      setOrder(await apiFetch(`/api/orders/${id}`));
    } catch (e: any) { setError(e.message || "Could not load order"); }
  }, [id]);

  useEffect(() => {
    (async () => { await load(); })();
  }, [load]);

  // Poll briefly after a Stripe return; only the webhook confirms payment.
  useEffect(() => {
    if (sp.get("payment") !== "success") return;
    let tries = 0;
    const t = setInterval(async () => {
      tries++;
      await load();
      if (tries > 10) clearInterval(t);
    }, 3000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  async function pay() {
    setBusy(true);
    try {
      const session: any = await apiFetch("/api/payments/create-checkout-session", { method: "POST", body: { orderId: id } });
      window.location.href = session.url;
    } catch (e: any) {
      toast(e.message || "Could not start payment", "error");
      setBusy(false);
    }
  }

  async function act(path: string, body: any, msg: string) {
    setBusy(true);
    try {
      await apiFetch(path, { method: "PATCH", body });
      toast(msg);
      await load();
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusy(false); }
  }

  async function review(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch("/api/reviews", { method: "POST", body: { orderId: id, rating, comment } });
      toast("Review submitted — thank you!");
      router.push("/dashboard/user/reviews");
    } catch (err: any) { toast(err.message, "error"); }
    finally { setBusy(false); }
  }

  if (error) return <ErrorState message={error} retry={load} />;
  if (!order) return <div className="p-10 text-center text-stone-500">Loading order…</div>;

  const addr = typeof order.shippingAddress === "string" ? { address: order.shippingAddress } : order.shippingAddress || {};
  const stepIdx = TIMELINE.indexOf(order.status);
  const cancelled = order.status === "cancelled" || order.status === "refunded";

  return (
    <div className="max-w-4xl">
      <Link href="/dashboard/user/orders" className="text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">← My Orders</Link>
      <h1 className="mt-3 text-2xl font-black">Order #{id.slice(-8)}</h1>
      <p className="mt-1 text-sm text-stone-500">Placed {fmtDateSafe(order.createdAt)}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-bold">Product</h2>
          <div className="mt-3 flex items-center gap-3">
            {order.listingImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={order.listingImage} alt="" className="h-16 w-20 rounded-xl object-cover" />
            )}
            <div className="min-w-0">
              <Link href={`/listings/${order.listingId}`} className="font-semibold hover:underline">{order.listingTitle || "Product"}</Link>
              <p className="text-sm text-stone-500">Seller: {order.seller?.name || "—"}</p>
            </div>
            <p className="ml-auto text-lg font-black text-teal-800 dark:text-teal-200">{bdt(order.amount)}</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <StatusBadge status={order.status} />
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-bold">Shipping details</h2>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex gap-2"><dt className="w-20 text-stone-500">Name</dt><dd>{addr.name || "—"}</dd></div>
            <div className="flex gap-2"><dt className="w-20 text-stone-500">Phone</dt><dd>{addr.phone || "—"}</dd></div>
            <div className="flex gap-2"><dt className="w-20 text-stone-500">Address</dt><dd>{addr.address || "—"}{addr.city ? `, ${addr.city}` : ""}{addr.postalCode ? ` ${addr.postalCode}` : ""}</dd></div>
            {addr.notes && <div className="flex gap-2"><dt className="w-20 text-stone-500">Notes</dt><dd>{addr.notes}</dd></div>}
          </dl>
          {order.seller && <p className="mt-3 text-sm text-stone-500">Seller contact: {order.seller.name}{order.seller.phone ? ` · ${order.seller.phone}` : ""}</p>}
        </div>
      </div>

      <div className="card mt-4 p-5">
        <h2 className="font-bold">Order timeline</h2>
        {cancelled ? (
          <p className="mt-2 text-sm capitalize">This order is {order.status}.</p>
        ) : (
          <ol className="mt-4 flex items-start" aria-label="Order progress">
            {TIMELINE.map((s, i) => (
              <li key={s} className="relative flex min-w-0 flex-1 flex-col items-center last:flex-none sm:flex-row sm:items-center">
                {i < TIMELINE.length - 1 && (
                  <span className={`absolute left-1/2 top-4 h-0.5 w-full sm:hidden ${i < stepIdx ? "bg-teal-600" : "bg-stone-200 dark:bg-stone-800"}`} aria-hidden />
                )}
                <span className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${i <= stepIdx ? "bg-teal-700 text-white" : "bg-stone-200 text-stone-500 dark:bg-stone-800"}`}>
                  {i < stepIdx ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                <span className={`mt-1.5 text-center text-[11px] capitalize sm:ml-2 sm:mt-0 sm:text-left sm:text-sm ${i <= stepIdx ? "font-semibold" : "text-stone-400"}`}>{s}</span>
                {i < TIMELINE.length - 1 && (
                  <span className={`mx-3 hidden h-0.5 flex-1 sm:block ${i < stepIdx ? "bg-teal-600" : "bg-stone-200 dark:bg-stone-800"}`} aria-hidden />
                )}
              </li>
            ))}
          </ol>
        )}
      </div>

      {order.payments?.length > 0 && (
        <div className="card mt-4 p-5">
          <h2 className="font-bold">Payment details</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {order.payments.map((p: any) => (
              <li key={p.id} className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs">{p.transactionId}</span>
                <span>{bdt(p.amount)}</span>
                <StatusBadge status={p.status} />
                <span className="text-stone-400">{fmtDateSafe(p.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {order.paymentStatus !== "paid" && order.paymentStatus !== "refunded" && !cancelled && (
          <button onClick={pay} className="btn-primary !py-3" disabled={busy}><CreditCard className="h-4 w-4" aria-hidden /> Pay {bdt(order.amount)} now</button>
        )}
        {order.status === "shipped" && (
          <button onClick={() => act(`/api/orders/${id}/status`, { status: "delivered" }, "Marked as delivered")} className="btn-primary !py-3" disabled={busy}><Truck className="h-4 w-4" aria-hidden /> Mark as Delivered</button>
        )}
        {(order.status === "pending" || order.status === "confirmed") && order.paymentStatus !== "paid" && (
          <button onClick={() => setConfirmCancel(true)} className="btn-outline !py-3" disabled={busy}>Cancel Order</button>
        )}
      </div>

      {order.status === "delivered" && !order.hasReview && (
        <form onSubmit={review} className="card mt-6 max-w-xl space-y-3 p-5">
          <h2 className="flex items-center gap-2 font-bold"><Star className="h-5 w-5 text-amber-500" aria-hidden /> Review this order</h2>
          <label><span className="label mb-1">Your rating (1–5)</span>
            <span className="flex items-center gap-2">
              <input type="range" min="1" max="5" step="1" value={rating} onChange={(e) => setRating(Number(e.target.value))} aria-label="Rating" className="min-h-11 flex-1 sm:flex-none" />
              <Stars value={rating} size="text-xl" /> <strong>{rating}</strong>
            </span>
          </label>
          <label><span className="label mb-1">Comment (optional)</span><textarea className="input" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} /></label>
          <button className="btn-primary !py-2.5" disabled={busy}>Submit Review</button>
        </form>
      )}
      {order.status === "delivered" && order.hasReview && (
        <p className="mt-6 rounded-xl bg-teal-50 p-3 text-sm text-teal-900 dark:bg-teal-950">You have already reviewed this order. See it under <Link href="/dashboard/user/reviews" className="font-semibold underline">My Reviews</Link>.</p>
      )}

      {confirmCancel && (
        <ConfirmDialog
          title="Cancel this order?"
          message="This unpaid order will be cancelled. This cannot be undone."
          confirmLabel="Yes, cancel order"
          busy={busy}
          onCancel={() => setConfirmCancel(false)}
          onConfirm={async () => { setConfirmCancel(false); await act(`/api/orders/${id}/cancel`, {}, "Order cancelled"); }}
        />
      )}
      <p className="mt-6 flex items-center gap-2 text-xs text-stone-400"><Package className="h-4 w-4" aria-hidden /> Payment is confirmed only after the gateway webhook verifies it server-side.</p>
    </div>
  );
}
