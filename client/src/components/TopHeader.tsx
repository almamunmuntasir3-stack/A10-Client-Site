"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Menu, Moon, Sun, Heart, Recycle } from "lucide-react";
import { useMe } from "@/lib/useMe";
import { useTheme } from "./Providers";
import NotificationBell from "./NotificationBell";
import ProfileMenu from "./ProfileMenu";
import { sellHrefFor, wishlistHrefFor } from "@/lib/market";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Reflects the /listings?search= param in the header box. Isolated under Suspense so static pages don't bail out. */
function SearchParamSync({ onSearch }: { onSearch: (v: string) => void }) {
  const pathname = usePathname();
  const sp = useSearchParams();
  const param = pathname === "/listings" ? sp.get("search") || "" : "";
  useEffect(() => {
    (async () => { onSearch(param); })();
  }, [param, onSearch]);
  return null;
}

export default function TopHeader({ onMenu, menuOpen }: { onMenu: () => void; menuOpen?: boolean }) {
  const { me } = useMe();
  const { dark, mounted, toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(q.trim() ? `/listings?search=${encodeURIComponent(q.trim())}` : "/listings");
  }

  const sellHref = sellHrefFor(me);
  const wishlistHref = wishlistHrefFor(me);
  const onHome = pathname === "/";

  const searchForm = (
    <form onSubmit={submitSearch} role="search" className="w-full min-w-0">
      <label className="relative block">
        <span className="sr-only">Search listings</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-teal-700 dark:text-teal-300" aria-hidden />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products…"
          className="input !rounded-full !pl-10"
        />
      </label>
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-teal-100 bg-white/95 backdrop-blur dark:border-teal-950 dark:bg-[#141C19]/95">
      <Suspense fallback={null}>
        <SearchParamSync onSearch={setQ} />
      </Suspense>
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-5">
        <button
          onClick={onMenu}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={!!menuOpen}
          className="icon-btn shrink-0 xl:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
        <Link href="/" aria-label="Notunbazar home" className="flex shrink-0 items-center gap-2 text-base font-black tracking-tight sm:text-lg">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white shadow-sm">
            <Recycle className="h-4.5 w-4.5" aria-hidden />
          </span>
          <span className="whitespace-nowrap">
            Notun<span className="text-teal-700 dark:text-teal-300">bazar</span><span className="text-[#D5A85C]">.</span>
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-0.5 xl:flex" aria-label="Primary">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-2 text-sm whitespace-nowrap transition ${
                  active
                    ? "bg-teal-700 font-semibold text-white shadow-sm"
                    : "font-medium text-stone-600 hover:bg-teal-50 hover:text-teal-900 dark:text-stone-300 dark:hover:bg-teal-950 dark:hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Center: global search — on the home page it lives in the hero instead */}
        {!onHome && (
          <div className="mx-auto hidden w-full max-w-xl min-w-0 flex-1 px-2 md:block">{searchForm}</div>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            onClick={toggleTheme}
            aria-label={mounted ? (dark ? "Switch to light mode" : "Switch to dark mode") : "Toggle theme"}
            className="icon-btn hidden sm:inline-flex"
          >
            {!mounted ? (
              <span className="block h-[18px] w-[18px]" aria-hidden />
            ) : dark ? (
              <Sun className="h-[18px] w-[18px]" aria-hidden />
            ) : (
              <Moon className="h-[18px] w-[18px]" aria-hidden />
            )}
          </button>

          {wishlistHref && (
            <Link href={wishlistHref} aria-label="Wishlist" className="icon-btn hidden sm:inline-flex">
              <Heart className="h-5 w-5" aria-hidden />
            </Link>
          )}

          {me && <NotificationBell />}

          {sellHref && (
            <Link href={sellHref} className="btn-primary hidden whitespace-nowrap lg:inline-flex">
              Sell an item
            </Link>
          )}

          {me ? (
            <ProfileMenu />
          ) : (
            <>
              <Link href="/login" className="btn-outline hidden sm:inline-flex">Login</Link>
              <Link href="/signup" className="btn-primary whitespace-nowrap">Register</Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile: full-width search below the compact bar */}
      {!onHome && <div className="px-3 pb-3 md:hidden">{searchForm}</div>}
    </header>
  );
}
