"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Menu, Moon, Sun, ChevronDown, Recycle } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { useMe } from "@/lib/useMe";
import { useTheme, useToast } from "./Providers";
import NotificationBell from "./NotificationBell";
import { dashboardHome } from "@/lib/market";

function Avatar({ src, name, size = "h-9 w-9" }: { src?: string | null; name: string; size?: string }) {
  // Initial-letter layer stays behind the photo; a broken image hides itself and reveals the fallback.
  return (
    <span className={`relative flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full bg-teal-100 font-bold text-teal-800`}>
      {(name || "U")[0]?.toUpperCase()}
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
      )}
    </span>
  );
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
  const toast = useToast();
  const [q, setQ] = useState("");
  const [userOpen, setUserOpen] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function logout() {
    setUserOpen(false);
    const res = await signOut().catch((e: any) => ({ error: e }));
    if ((res as any)?.error) {
      toast((res as any).error.message || "Logout failed. Please try again.", "error");
      return;
    }
    // signOut cleared the server session + cookie and useSession now reports
    // null, so useMe derives me=null and this header switches to Login/Register.
    toast("Signed out", "info");
    router.replace("/");
    router.refresh();
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(q.trim() ? `/listings?search=${encodeURIComponent(q.trim())}` : "/listings");
  }

  const home = dashboardHome(me);
  const img = me?.image || me?.profileImage;

  return (
    <header className="sticky top-0 z-40 grid h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-teal-100 bg-white/95 px-3 backdrop-blur sm:gap-3 sm:px-5 dark:border-teal-950 dark:bg-[#141C19]/95">
      <Suspense fallback={null}>
        <SearchParamSync onSearch={setQ} />
      </Suspense>
      {/* Far left: hamburger toggle + brand name (always visible) */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        <button
          onClick={onMenu}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={!!menuOpen}
          aria-controls="bechedaw-site-sidebar"
          className="shrink-0 rounded-full border border-teal-100 p-2 text-teal-900 transition hover:bg-teal-50 dark:border-teal-900 dark:text-teal-100 dark:hover:bg-teal-950"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/" aria-label="Notunbazar home" className="flex items-center gap-2 text-base font-black tracking-tight sm:text-lg">
          <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white shadow-sm sm:flex">
            <Recycle className="h-4.5 w-4.5" aria-hidden />
          </span>
          <span className="whitespace-nowrap">
            Notun<span className="text-teal-700 dark:text-teal-300">bazar</span><span className="text-[#D5A85C]">.</span>
          </span>
        </Link>
      </div>

      {/* Center: global search — on the home page it lives in the hero instead */}
      {pathname === "/" ? (
        <span aria-hidden="true" />
      ) : (
        <form onSubmit={submitSearch} role="search" className="w-full min-w-0 max-w-xl justify-self-center">
          <label className="relative block">
            <span className="sr-only">Search listings</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-teal-700 dark:text-teal-300" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products…"
              className="input !rounded-full !py-2.5 !pl-10"
            />
          </label>
        </form>
      )}

      <div className="flex shrink-0 items-center justify-self-end gap-1.5 sm:gap-2.5">
        <button
          onClick={toggleTheme}
          aria-label={mounted ? (dark ? "Switch to light mode" : "Switch to dark mode") : "Toggle theme"}
          className="rounded-full border border-teal-100 p-2 text-teal-900 transition hover:bg-teal-50 dark:border-teal-900 dark:text-teal-100 dark:hover:bg-teal-950"
        >
          {!mounted ? (
            <span className="block h-[18px] w-[18px]" aria-hidden />
          ) : dark ? (
            <Sun className="h-[18px] w-[18px]" aria-hidden />
          ) : (
            <Moon className="h-[18px] w-[18px]" aria-hidden />
          )}
        </button>

        {me ? (
          <>
            <NotificationBell />
            <div className="relative" ref={userRef}>
              <button
                onClick={() => setUserOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={userOpen}
                className="flex items-center gap-2 rounded-full border border-teal-100 py-1 pl-1 pr-2 transition hover:bg-teal-50 dark:border-teal-900 dark:hover:bg-teal-950"
              >
                <Avatar src={img} name={me.name} />
                <span className="hidden max-w-32 truncate text-sm font-semibold xl:block">{me.name}</span>
                <ChevronDown className="hidden h-4 w-4 sm:block" aria-hidden />
              </button>
              {userOpen && (
                <div className="card absolute right-0 top-full z-50 mt-2 w-56 p-2 shadow-lg" role="menu">
                  <p className="px-3 py-2 text-xs capitalize text-stone-500">
                    {me.role} account{me.role === "seller" && me.sellerStatus ? ` · ${me.sellerStatus}` : ""}
                  </p>
                  <Link href={home} onClick={() => setUserOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-teal-50 dark:hover:bg-teal-950" role="menuitem">Dashboard</Link>
                  <Link href={me.role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile"} onClick={() => setUserOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-teal-50 dark:hover:bg-teal-950" role="menuitem">Profile Settings</Link>
                  {(me.role === "user" || me.role === "seller") && (
                    <Link href="/dashboard/user/wishlist" onClick={() => setUserOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-teal-50 dark:hover:bg-teal-950" role="menuitem">Wishlist</Link>
                  )}
                  <button onClick={logout} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50 dark:hover:bg-red-950" role="menuitem">Logout</button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link href="/login" className="btn-outline hidden !py-2 sm:inline-flex">Login</Link>
            <Link href="/signup" className="btn-primary !py-2">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}
