"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  ShieldCheck,
  LogOut,
  X,
  Moon,
  Sun,
  Home,
  Recycle,
  LayoutDashboard,
  Users,
  Store,
  Package,
  Shapes,
  ShoppingBag,
  CreditCard,
  Star,
  User,
  Plus,
  ShoppingCart,
  FileText,
  Heart,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { useMe } from "@/lib/useMe";
import { useToast, useTheme } from "./Providers";
import { StatusBadge } from "./ui";
import NotificationBell from "./NotificationBell";
import ProfileMenu from "./ProfileMenu";
import { dashboardHome } from "@/lib/market";

type NavItem = { href: string; label: string; icon: LucideIcon };

function navFor(role: string, sellerStatus?: string | null): { title: string; items: NavItem[] } {
  if (role === "admin") {
    return {
      title: "Admin",
      items: [
        { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
        { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
        { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: Store },
        { href: "/dashboard/admin/listings", label: "Manage Listings", icon: Package },
        { href: "/dashboard/admin/categories", label: "Categories", icon: Shapes },
        { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
        { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
        { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
        { href: "/dashboard/admin/profile", label: "Profile Settings", icon: User },
      ],
    };
  }
  if (role === "seller") {
    if (sellerStatus === "approved" || !sellerStatus) {
      return {
        title: "Seller",
        items: [
          { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
          { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
          { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: Plus },
          { href: "/dashboard/seller/orders", label: "Seller Orders", icon: ShoppingBag },
          { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingCart },
          { href: "/dashboard/seller/reviews", label: "Seller Reviews", icon: Star },
          { href: "/dashboard/seller/profile", label: "Seller Profile", icon: User },
        ],
      };
    }
    return {
      title: "Seller (pending)",
      items: [
        { href: "/dashboard/seller", label: "Application Status", icon: FileText },
        { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingCart },
        { href: "/dashboard/seller/profile", label: "Seller Profile", icon: User },
      ],
    };
  }
  return {
    title: "My Account",
    items: [
      { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
      { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
      { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
      { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
      { href: "/dashboard/user/profile", label: "Profile Settings", icon: User },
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

  // Drawer closes on navigation (adjust state during render, as in SiteShell).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (loading || !session || !me) {
    return <div className="p-16 text-center text-stone-500">Loading your dashboard…</div>;
  }
  if ((area === "admin" && role !== "admin") || (area === "seller" && role !== "seller" && role !== "admin") || (area === "user" && role === "admin")) {
    return <div className="p-16 text-center text-stone-500">Redirecting…</div>;
  }

  const nav = navFor(role, me.sellerStatus);
  const img = me.image || me.profileImage;
  // Longest matching href wins, so "Create Listing" takes over from "My Listings".
  const activeItem = nav.items
    .filter((n) => pathname === n.href || pathname.startsWith(`${n.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const crumbLabel = activeItem?.label || nav.title;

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
      <Link href="/" onClick={() => setOpen(false)} className="flex h-16 shrink-0 items-center gap-2.5 border-b border-teal-100 px-5 dark:border-teal-950" aria-label="Notunbazar home">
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
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-3" aria-label={`${nav.title} dashboard`}>
        {nav.items.map((n) => {
          const active = activeItem?.href === n.href;
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${active ? "bg-teal-700 text-white shadow-sm" : "hover:bg-teal-50 dark:hover:bg-teal-950"}`}
            >
              <n.icon className={`h-4.5 w-4.5 shrink-0 ${active ? "text-white" : "text-teal-700 dark:text-teal-400"}`} aria-hidden />
              {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-2 p-4">
        <p className="flex items-center gap-1.5 px-1 text-xs text-stone-400">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Protected by server-side roles
        </p>
        <button onClick={logout} className="btn-outline w-full text-xs">
          <LogOut className="h-3.5 w-3.5" aria-hidden /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex w-full">
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 overflow-y-auto border-r border-teal-100 bg-white lg:block dark:border-teal-950 dark:bg-[#1d2924]">{sidebar}</aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-teal-100 bg-background/95 backdrop-blur dark:border-teal-950">
          <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-6">
            <button onClick={() => setOpen(true)} className="btn-outline shrink-0 !px-3 lg:hidden" aria-label="Open dashboard menu">
              <Menu className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Menu</span>
            </button>
            <nav className="flex min-w-0 items-center gap-1.5 text-sm" aria-label="Breadcrumb">
              <Link href={dashboardHome(me)} className="truncate font-medium text-stone-500 hover:text-teal-800 dark:text-stone-400 dark:hover:text-teal-100">
                {nav.title}
              </Link>
              <ChevronRight className="h-4 w-4 shrink-0 text-stone-400" aria-hidden />
              <span className="truncate font-semibold" aria-current="page">
                {crumbLabel}
              </span>
            </nav>
            <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              <Link href="/" aria-label="Back to Home" className="btn-outline hidden sm:inline-flex">
                <Home className="h-4 w-4" aria-hidden /> Back to Home
              </Link>
              <Link href="/" aria-label="Back to Home" className="icon-btn sm:hidden">
                <Home className="h-5 w-5" aria-hidden />
              </Link>
              <button
                onClick={toggleTheme}
                className="icon-btn"
                aria-label={mounted ? (dark ? "Switch to light mode" : "Switch to dark mode") : "Toggle theme"}
              >
                {mounted ? (dark ? <Sun className="h-4.5 w-4.5" aria-hidden /> : <Moon className="h-4.5 w-4.5" aria-hidden />) : <span className="h-4.5 w-4.5" aria-hidden />}
              </button>
              <NotificationBell />
              <ProfileMenu />
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">{children}</div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[90] lg:hidden" role="dialog" aria-modal="true" aria-label={`${nav.title} dashboard`}>
          <button className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} aria-label="Close menu" />
          <div className="drawer-enter absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto border-r border-teal-100 bg-white shadow-2xl dark:border-teal-950 dark:bg-[#1d2924]">
            <button onClick={() => setOpen(false)} className="icon-btn float-right m-3" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </div>
        </div>
      )}
    </div>
  );
}
