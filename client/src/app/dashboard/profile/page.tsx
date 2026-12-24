"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMe } from "@/lib/useMe";
import { profileHrefFor } from "@/lib/market";

export default function LegacyProfileRedirect() {
  const router = useRouter();
  const { me, loading, session } = useMe();
  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace(`/login?redirect=${encodeURIComponent("/dashboard/user/profile")}`);
      return;
    }
    if (me) router.replace(profileHrefFor(me));
  }, [loading, session, me, router]);
  return <div className="p-16 text-center text-stone-500">Loading your dashboard…</div>;
}
