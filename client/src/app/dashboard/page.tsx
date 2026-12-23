"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMe } from "@/lib/useMe";
import { dashboardHome } from "@/lib/market";

export default function DashboardIndex() {
  const router = useRouter();
  const { me, loading } = useMe();
  useEffect(() => {
    if (!loading && me) router.replace(dashboardHome(me));
  }, [loading, me, router]);
  return <div className="p-16 text-center text-stone-500">Opening your dashboard…</div>;
}
