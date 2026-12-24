"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMe } from "@/lib/useMe";
import { ordersHrefFor } from "@/lib/market";

export default function LegacyOrdersRedirect() {
  const router = useRouter();
  const { me, loading, session } = useMe();
  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace(`/login?redirect=${encodeURIComponent("/dashboard/user/orders")}`);
      return;
    }
    if (me) router.replace(ordersHrefFor(me));
  }, [loading, session, me, router]);
  return <div className="p-16 text-center text-stone-500">Loading your dashboard…</div>;
}
