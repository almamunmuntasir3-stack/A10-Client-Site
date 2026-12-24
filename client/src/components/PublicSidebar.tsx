"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Shapes, Info, Mail, Recycle, ArrowRight, X, Heart, LayoutDashboard, Moon, Sun } from "lucide-react";
import { useMe } from "@/lib/useMe";
import { useTheme } from "./Providers";
import { dashboardHome, sellHrefFor, wishlistHrefFor } from "@/lib/market";

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/listings", label: "Browse Listings", icon: LayoutGrid },
  { href: "/categories", label: "Categories", icon: Shapes },
  { href: "/about", label: "About Us", icon: Info },
  { href: "/contact", label: "Contact", icon: Mail },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function PublicSidebar({ onNavigate, onClose }: { onNavigate?: () => void; onClose?: () => void }) {
  const pathname = usePathname();
  const { me } = useMe();
  const { dark, mounted, toggleTheme } = useTheme();
  const sellHref = sellHrefFor(me);
  const wishlistHref = wishlistHrefFor(me);
  const extraNav = me
    ? [
        { href: dashboardHome(me), label: "Dashboard", icon: LayoutDashboard },
        ...(wishlistHref ? [{ href: wishlistHref, label: "Wishlist", icon: Heart }] : []),
      ]
    : [];

  return (
    <div className="flex h-full flex-col bg-white dark:bg-[#1D2924]">
      <div className="flex h-16 items-center pr-3">
        <Link href="/" onClick={onNavigate} className="flex min-w-0 flex-1 items-center gap-2.5 px-5 text-lg font-black tracking-tight" aria-label="Notunbazar home">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
            <Recycle className="h-5 w-5" aria-hidden />
          </span>
          <span className="truncate">
            Notun<span className="text-teal-700 dark:text-teal-300">bazar</span><span className="text-[#D5A85C]">.</span>
          </span>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="shrink-0 rounded-full border border-teal-100 p-1.5 text-teal-900 transition hover:bg-teal-50 dark:border-teal-900 dark:text-teal-100 dark:hover:bg-teal-950"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3" aria-label="Primary">
        {[...NAV, ...extraNav].map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium transition-colors ${
                active
                  ? "bg-teal-700 text-white shadow-sm"
                  : "text-stone-600 hover:bg-teal-50 hover:text-teal-900 dark:text-stone-300 dark:hover:bg-teal-950 dark:hover:text-white"
              }`}
            >
              <item.icon className={`h-5 w-5 shrink-0 ${active ? "text-white" : "text-teal-700 dark:text-teal-400"}`} aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4">
        <button
          onClick={toggleTheme}
          className="btn-outline mb-3 w-full sm:hidden"
          aria-label={mounted ? (dark ? "Switch to light mode" : "Switch to dark mode") : "Toggle theme"}
        >
          {mounted ? (dark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />) : <span className="h-4 w-4" aria-hidden />}
          {mounted ? (dark ? "Light mode" : "Dark mode") : "Theme"}
        </button>
        {sellHref && (
          <div className="rounded-2xl bg-teal-50 p-4 dark:bg-teal-950/70">
            <p className="text-sm font-bold">Sell what you don&apos;t use</p>
            <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">Reach our community of buyers with a free listing.</p>
            <Link
              href={sellHref}
              onClick={onNavigate}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300"
            >
              Start selling <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        )}
        <p className="mt-4 px-1 text-[11px] text-stone-400">© {new Date().getFullYear()} Notunbazar</p>
      </div>
    </div>
  );
}
