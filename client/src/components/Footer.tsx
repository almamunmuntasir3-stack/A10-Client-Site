"use client";
import Link from "next/link";
import { Recycle, ShieldCheck, CreditCard, MessageCircle } from "lucide-react";
import { useMe } from "@/lib/useMe";
import { sellHrefFor } from "@/lib/market";

export default function Footer() {
  const { me } = useMe();
  const sellHref = sellHrefFor(me);
  return (
    <footer className="mt-20 border-t border-teal-100 bg-white dark:border-teal-950 dark:bg-[#141C19]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div>
          <p className="flex items-center gap-2 text-lg font-black">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Recycle className="h-4 w-4" aria-hidden />
            </span>
            Notun<span className="-ml-2 text-teal-700 dark:text-teal-300">bazar</span><span className="-ml-2 text-[#D5A85C]">.</span>
          </p>
          <p className="mt-3 text-sm text-stone-500">A trusted community marketplace where quality pre-owned products find new homes.</p>
        </div>
        <nav aria-label="Marketplace">
          <h3 className="font-bold">Marketplace</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-500">
            <li><Link href="/listings" className="hover:text-teal-700">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-teal-700">Categories</Link></li>
            {sellHref && <li><Link href={sellHref} className="hover:text-teal-700">Start Selling</Link></li>}
          </ul>
        </nav>
        <nav aria-label="Company">
          <h3 className="font-bold">Company</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-500">
            <li><Link href="/about" className="hover:text-teal-700">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-teal-700">Contact</Link></li>
          </ul>
        </nav>
        <div>
          <h3 className="font-bold">Shop with confidence</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-500">
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden /> Moderated listings</li>
            <li className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-teal-700" aria-hidden /> Secure payments</li>
            <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4 text-teal-700" aria-hidden /> Community reviews</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-teal-100 py-4 text-center text-xs text-stone-500 dark:border-teal-950">
        © {new Date().getFullYear()} Notunbazar — Community Buy &amp; Sell Marketplace for Pre-Owned Goods
      </div>
    </footer>
  );
}
