"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, Plus, Shapes, User, type LucideIcon } from "lucide-react";
import { useMe } from "@/lib/useMe";
import { dashboardHome, sellHrefFor, wishlistHrefFor } from "@/lib/market";

const HIDDEN_PREFIXES = ["/login", "/signup", "/payment-success", "/payment-cancelled", "/unauthorized"];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { me, loading } = useMe();

  if (loading) return null;
  if (pathname.startsWith("/dashboard")) return null;
  // The product page has its own sticky Buy bar in this space.
  if (/^\/listings\/.+/.test(pathname)) return null;
  if (HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;
  // Admins use the desktop-style header; guests, customers and sellers get the customer bar.
  if (me?.role === "admin") return null;

  const sellHref = sellHrefFor(me);
  const wishlistHref = wishlistHrefFor(me);
  const accountHref = me ? dashboardHome(me) : `/login?redirect=${encodeURIComponent("/dashboard/user")}`;

  const items: { href: string; label: string; icon: LucideIcon; active: boolean; highlight?: boolean }[] = [
    { href: "/", label: "Home", icon: Home, active: pathname === "/" },
    { href: "/categories", label: "Categories", icon: Shapes, active: pathname.startsWith("/categories") },
    ...(sellHref ? [{ href: sellHref, label: "Sell", icon: Plus, active: pathname === sellHref, highlight: true }] : []),
    ...(wishlistHref ? [{ href: wishlistHref, label: "Wishlist", icon: Heart, active: pathname.startsWith("/dashboard/user/wishlist") }] : []),
    { href: accountHref, label: "Account", icon: User, active: false },
  ];

  return (
    <>
      <div aria-hidden className="h-[calc(3.75rem+env(safe-area-inset-bottom))] lg:hidden" />
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-teal-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden dark:border-teal-950 dark:bg-[#141C19]/95"
      >
        <div className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
          {items.map((item) =>
            item.highlight ? (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium text-teal-800 dark:text-teal-100"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-white shadow-sm">
                  <item.icon className="h-5 w-5" aria-hidden />
                </span>
                {item.label}
              </Link>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium ${
                  item.active
                    ? "text-teal-700 dark:text-teal-300"
                    : "text-stone-500 hover:text-teal-800 dark:text-stone-400 dark:hover:text-teal-100"
                }`}
              >
                <item.icon className="h-5.5 w-5.5" aria-hidden />
                {item.label}
              </Link>
            ),
          )}
        </div>
      </nav>
    </>
  );
}
