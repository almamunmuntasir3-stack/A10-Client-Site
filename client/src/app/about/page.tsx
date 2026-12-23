"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, CreditCard, BadgeCheck, Star, Sparkles } from "lucide-react";
import { publicFetch } from "@/lib/api";

export default function AboutPage() {
  const [stats, setStats] = useState<{ listings: number; categories: number; sellers: number } | null>(null);
  useEffect(() => {
    publicFetch("/api/listings/stats").then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <h1 className="text-3xl font-black sm:text-4xl">About Notunbazar</h1>
      <p className="mt-4 leading-relaxed text-stone-600 dark:text-stone-300">
        Notunbazar is a trusted community marketplace where people buy and sell quality pre-owned products. Instead of
        good items ending up in landfills, they find new homes — at fair prices, from verified community sellers.
      </p>
      <p className="mt-3 leading-relaxed text-stone-600 dark:text-stone-300">
        Every seller application is reviewed by our admins and every listing is moderated before it goes public.
        Payments run through a secure gateway and are only confirmed after server-side verification, and buyers can
        review sellers after delivered orders — so trust is built into every transaction.
      </p>

      {stats && (
        <div className="mt-8 grid grid-cols-3 gap-4 text-center">
          <div className="card p-5"><p className="text-2xl font-black text-teal-800 dark:text-teal-200">{stats.listings}</p><p className="text-sm text-stone-500">Live listings</p></div>
          <div className="card p-5"><p className="text-2xl font-black text-teal-800 dark:text-teal-200">{stats.sellers}</p><p className="text-sm text-stone-500">Community sellers</p></div>
          <div className="card p-5"><p className="text-2xl font-black text-teal-800 dark:text-teal-200">{stats.categories}</p><p className="text-sm text-stone-500">Categories</p></div>
        </div>
      )}

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {[
          { icon: BadgeCheck, title: "Verified sellers", text: "Admin-approved seller accounts with business details on file." },
          { icon: ShieldCheck, title: "Moderated listings", text: "Nothing goes public until an admin approves it." },
          { icon: CreditCard, title: "Secure payments", text: "Gateway-verified payments; orders confirm only after verification." },
          { icon: Star, title: "Real reviews", text: "Only delivered orders can be reviewed — one review per order." },
          { icon: Sparkles, title: "AI assistant", text: "The Notunbazar Assistant recommends only real, approved listings." },
        ].map((s) => (
          <div key={s.title} className="card flex gap-4 p-5">
            <s.icon className="mt-0.5 h-8 w-8 shrink-0 text-teal-700 dark:text-teal-300" aria-hidden />
            <div><h2 className="font-bold">{s.title}</h2><p className="mt-1 text-sm text-stone-500">{s.text}</p></div>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link href="/listings" className="btn-primary !px-6 !py-3">Browse the marketplace</Link>
      </div>
    </div>
  );
}
