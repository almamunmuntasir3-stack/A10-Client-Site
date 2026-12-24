"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Heart, LayoutDashboard, LogOut, Package, User } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { useMe } from "@/lib/useMe";
import { dashboardHome, ordersHrefFor, profileHrefFor, wishlistHrefFor } from "@/lib/market";
import { useToast } from "./Providers";

export function Avatar({ src, name, size = "h-9 w-9" }: { src?: string | null; name: string; size?: string }) {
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

export default function ProfileMenu() {
  const { me } = useMe();
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [userOpen, setUserOpen] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);

  // Close on navigation (adjust state during render, as in SiteShell).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setUserOpen(false);
  }

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setUserOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!me) return null;

  async function logout() {
    setUserOpen(false);
    const res = await signOut().catch((e: any) => ({ error: e }));
    if ((res as any)?.error) {
      toast((res as any).error.message || "Logout failed. Please try again.", "error");
      return;
    }
    // signOut cleared the server session + cookie and useSession now reports
    // null, so useMe derives me=null everywhere this menu is used.
    toast("Signed out", "info");
    router.replace("/");
    router.refresh();
  }

  const img = me.image || me.profileImage;
  const wishlistHref = wishlistHrefFor(me);
  const itemCls = "flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-teal-50 dark:hover:bg-teal-950";

  return (
    <div className="relative" ref={userRef}>
      <button
        onClick={() => setUserOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={userOpen}
        aria-label="Profile menu"
        className="flex min-h-11 items-center gap-2 rounded-full border border-teal-100 py-1 pl-1 pr-2 transition hover:bg-teal-50 dark:border-teal-900 dark:hover:bg-teal-950"
      >
        <Avatar src={img} name={me.name} />
        <span className="hidden max-w-32 truncate text-sm font-semibold xl:block">{me.name}</span>
        <ChevronDown className="hidden h-4 w-4 sm:block" aria-hidden />
      </button>
      {userOpen && (
        <div className="card absolute right-0 top-full z-50 mt-2 w-60 p-2 shadow-lg" role="menu">
          <p className="px-3 py-2 text-xs capitalize text-stone-500">
            {me.role} account{me.role === "seller" && me.sellerStatus ? ` · ${me.sellerStatus}` : ""}
          </p>
          <Link href={profileHrefFor(me)} onClick={() => setUserOpen(false)} className={itemCls} role="menuitem">
            <User className="h-4.5 w-4.5 shrink-0 text-teal-700 dark:text-teal-300" aria-hidden /> Profile Settings
          </Link>
          <Link href={ordersHrefFor(me)} onClick={() => setUserOpen(false)} className={itemCls} role="menuitem">
            <Package className="h-4.5 w-4.5 shrink-0 text-teal-700 dark:text-teal-300" aria-hidden /> My Orders
          </Link>
          {wishlistHref && (
            <Link href={wishlistHref} onClick={() => setUserOpen(false)} className={itemCls} role="menuitem">
              <Heart className="h-4.5 w-4.5 shrink-0 text-teal-700 dark:text-teal-300" aria-hidden /> Wishlist
            </Link>
          )}
          <Link href={dashboardHome(me)} onClick={() => setUserOpen(false)} className={itemCls} role="menuitem">
            <LayoutDashboard className="h-4.5 w-4.5 shrink-0 text-teal-700 dark:text-teal-300" aria-hidden /> Dashboard
          </Link>
          <button onClick={logout} className={`${itemCls} w-full text-left text-red-700 hover:bg-red-50 dark:hover:bg-red-950`} role="menuitem">
            <LogOut className="h-4.5 w-4.5 shrink-0" aria-hidden /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
