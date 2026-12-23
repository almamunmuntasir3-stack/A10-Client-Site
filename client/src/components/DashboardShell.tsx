"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShieldCheck, LogOut, X, Moon, Sun, Home, Recycle } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { useMe } from "@/lib/useMe";
import { useToast, useTheme } from "./Providers";
import { StatusBadge } from "./ui";

type NavItem = { href: string; label: string };

function navFor(role: string, sellerStatus?: string | null): { title: string; items: NavItem[] } {
  if (role === "admin") {
    return {
      title: "Admin",
      items: [
        { href: "/dashboard/admin", label: "Overview" },
        { href: "/dashboard/admin/users", label: "Manage Users" },
        { href: "/dashboard/admin/sellers", label: "Manage Sellers" },
        { href: "/dashboard/admin/listings", label: "Manage Listings" },
        { href: "/dashboard/admin/categories", label: "Categories" },
        { href: "/dashboard/admin/orders", label: "Orders" },
        { href: "/dashboard/admin/transactions", label: "Transactions" },
        { href: "/dashboard/admin/reviews", label: "Reviews" },
      ],
    };
  }
  if (role === "seller") {
    if (sellerStatus === "approved" || !sellerStatus) {
      return {
        title: "Seller",
        items: [
          { href: "/dashboard/seller", label: "Overview" },
          { href: "/dashboard/seller/listings", label: "My Listings" },
          { href: "/dashboard/seller/listings/create", label: "Create Listing" },
          { href: "/dashboard/seller/orders", label: "Seller Orders" },
          { href: "/dashboard/seller/purchases", label: "My Purchases" },
          { href: "/dashboard/seller/reviews", label: "Seller Reviews" },
          { href: "/dashboard/seller/profile", label: "Seller Profile" },
        ],
      };
    }
    return {
      title: "Seller (pending)",
      items: [
        { href: "/dashboard/seller", label: "Application Status" },
        { href: "/dashboard/seller/purchases", label: "My Purchases" },
        { href: "/dashboard/seller/profile", label: "Seller Profile" },
      ],
    };
  }
  return {
    title: "My Account",
    items: [
      { href: "/dashboard/user", label: "Overview" },
      { href: "/dashboard/user/orders", label: "My Orders" },
      { href: "/dashboard/user/wishlist", label: "Wishlist" },
      { href: "/dashboard/user/reviews", label: "My Reviews" },
      { href: "/dashboard/user/become-seller", label: "Become a Seller" },
      { href: "/dashboard/user/profile", label: "Profile Settings" },
    ],
  };
}

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const { me, loading, session } = useMe();
  const { dark, mounted, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const role = me?.role || "user";
  const area = pathname.startsWith("/dashboard/admin") ? "admin" : pathname.startsWith("/dashboard/seller") ? "seller" : pathname.startsWith("/dashboard/user") ? "user" : "root";

  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!me) return;
    if (area === "admin" && role !== "admin") router.replace("/unauthorized");
    else if (area === "seller" && role !== "seller" && role !== "admin") router.replace("/dashboard/user/become-seller");
    else if (area === "user" && role === "admin") router.replace("/dashboard/admin");
  }, [loading, session, me, role, area, pathname, router]);

  if (loading || !session || !me) {
    return <div className="p-16 text-center text-stone-500">Loading your dashboard…</div>;
  }
  if ((area === "admin" && role !== "admin") || (area === "seller" && role !== "seller" && role !== "admin") || (area === "user" && role === "admin")) {
    return <div className="p-16 text-center text-stone-500">Redirecting…</div>;
  }

  const nav = navFor(role, me.sellerStatus);
  const img = me.image || me.profileImage;

  async function logout() {
    const res = await signOut().catch((e: any) => ({ error: e }));
    if ((res as any)?.error) {
      toast((res as any).error.message || "Logout failed. Please try again.", "error");
      return;
    }
    // Session is gone (useMe derives me=null), so the dashboard guard below
    // can no longer pass — leave to the homepage with a refreshed router cache.
    toast("Signed out", "info");
    router.replace("/");
    router.refresh();
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/" onClick={() => setOpen(false)} className="flex h-14 items-center gap-2.5 border-b border-teal-100 px-5 dark:border-teal-950" aria-label="Notunbazar home">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white shadow-sm">
          <Recycle className="h-4.5 w-4.5" aria-hidden />
        </span>
        <span className="text-base font-black tracking-tight">
          Notun<span className="text-teal-700 dark:text-teal-300">bazar</span><span className="text-[#D5A85C]">.</span>
        </span>
      </Link>
      <div className="flex items-center gap-3 p-5">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" className="h-11 w-11 rounded-full object-cover" />
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-100 text-lg font-black text-teal-800">{(me.name || "U")[0]?.toUpperCase()}</span>
        )}
        <div className="min-w-0">
          <p className="truncate font-bold">{me.name}</p>
          <p className="truncate text-xs text-stone-500">{me.email}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <span className="badge bg-teal-700 text-white capitalize">{role}</span>
            {role === "seller" && me.sellerStatus && <StatusBadge status={me.sellerStatus} />}
            {me.isBanned && <span className="badge bg-red-600 text-white">Banned</span>}
          </div>
        </div>
      </div>
      <div className="px-3 pb-2">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5 rounded-xl border border-teal-100 bg-teal-50/70 px-4 py-2.5 text-sm font-semibold text-teal-900 transition hover:bg-teal-50 dark:border-teal-900 dark:bg-teal-950/60 dark:text-teal-100 dark:hover:bg-teal-950"
        >
          <Home className="h-4.5 w-4.5 shrink-0 text-teal-700 dark:text-teal-300" aria-hidden />
          Back to Home
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label={`${nav.title} dashboard`}>
        {nav.items.map((n) => {
          const active = pathname === n.href || (n.href !== "/dashboard/admin" && n.href !== "/dashboard/seller" && n.href !== "/dashboard/user" && pathname.startsWith(n.href));
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`block rounded-xl px-4 py-2.5 text-sm font-medium transition ${active ? "bg-teal-700 text-white shadow-sm" : "hover:bg-teal-50 dark:hover:bg-teal-950"}`}
            >
              {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-2 p-4">
        <p className="flex items-center gap-1.5 px-1 text-xs text-stone-400">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Protected by server-side roles
        </p>
        <button onClick={toggleTheme} className="btn-outline w-full !py-2 text-xs" aria-label={mounted ? (dark ? "Switch to light mode" : "Switch to dark mode") : "Toggle theme"}>
          {mounted ? (dark ? <Sun className="h-3.5 w-3.5" aria-hidden /> : <Moon className="h-3.5 w-3.5" aria-hidden />) : <span className="h-3.5 w-3.5" aria-hidden />}
          {mounted ? (dark ? "Light mode" : "Dark mode") : "Theme"}
        </button>
        <button onClick={logout} className="btn-outline w-full !py-2 text-xs">
          <LogOut className="h-3.5 w-3.5" aria-hidden /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-[90rem] gap-0 px-0 md:px-4 md:py-6">
      <aside className="card sticky top-6 hidden h-[calc(100vh-3rem)] w-72 shrink-0 overflow-y-auto md:block">{sidebar}</aside>
      <div className="min-w-0 flex-1 md:pl-6">
        <div className="flex items-center gap-3 px-4 pt-4 md:hidden">
          <button onClick={() => setOpen(true)} className="btn-outline !px-3 !py-1.5" aria-label="Open dashboard menu">
            <Menu className="h-4 w-4" aria-hidden /> Menu
          </button>
          <span className="text-sm font-bold capitalize">{nav.title} dashboard</span>
        </div>
        {open && (
          <div className="fixed inset-0 z-[90] bg-black/50" onClick={() => setOpen(false)}>
            <div className="card h-full w-72 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setOpen(false)} className="float-right p-3" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
              {sidebar}
            </div>
          </div>
        )}
        <div className="p-4 md:p-2">{children}</div>
      </div>
    </div>
  );
}
