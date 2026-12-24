"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

function Inner() {
  const sp = useSearchParams();
  const sessionId = sp.get("session_id");
  const [state, setState] = useState<"checking" | "paid" | "pending">(() => (sessionId ? "checking" : "pending"));
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    if (!sessionId) return;
    let tries = 0;
    let stopped = false;
    (async () => {
      while (!stopped && tries < 12) {
        tries++;
        try {
          const d: any = await apiFetch(`/api/payments/session/${encodeURIComponent(sessionId)}`);
          setOrderId(d.order?.id || "");
          if (d.payment?.status === "paid" || d.order?.paymentStatus === "paid") { setState("paid"); return; }
        } catch { /* keep polling */ }
        await new Promise((r) => setTimeout(r, 2500));
      }
      if (!stopped) setState("pending");
    })();
    return () => { stopped = true; };
  }, [sessionId]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center sm:py-20">
      <div className="card p-6 sm:p-8">
        {state === "checking" && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-teal-700" aria-hidden />
            <h1 className="mt-4 text-xl font-black">Verifying your payment…</h1>
            <p className="mt-2 text-sm text-stone-500">We confirm payment only after the gateway webhook verifies it on the server.</p>
          </>
        )}
        {state === "paid" && (
          <>
            <CheckCircle2 className="mx-auto h-10 w-10 text-teal-700" aria-hidden />
            <h1 className="mt-4 text-xl font-black">Payment confirmed</h1>
            <p className="mt-2 text-sm text-stone-500">Your order is confirmed and the seller can now ship it.</p>
            <Link href={orderId ? `/dashboard/user/orders/${orderId}` : "/dashboard/user/orders"} className="btn-primary mt-6 !py-3">View order</Link>
          </>
        )}
        {state === "pending" && (
          <>
            <h1 className="text-xl font-black">Still verifying…</h1>
            <p className="mt-2 text-sm text-stone-500">The gateway confirmation may take a moment. Your order status in My Orders is the source of truth — check again shortly.</p>
            <Link href="/dashboard/user/orders" className="btn-primary mt-6 !py-3">Go to My Orders</Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
