"use client";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import PublicSidebar from "./PublicSidebar";
import TopHeader from "./TopHeader";
import Footer from "./Footer";
import MobileBottomNav from "./MobileBottomNav";

/**
 * App frame.
 * - Public pages: sticky top navbar (TopHeader) with a mobile/tablet drawer
 *   menu; the drawer closes on navigation, Escape, or its close button, and
 *   locks background scroll while open.
 * - Dashboard routes keep their own role-based shell (DashboardShell) with
 *   no public header/footer.
 */
export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isDashboard = pathname.startsWith("/dashboard");

  // Route changes always reset the drawer (adjust state during render —
  // the React-recommended pattern for resetting state on navigation).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setDrawerOpen(false);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  if (isDashboard) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <div className="flex flex-1 flex-col">
      <TopHeader onMenu={() => setDrawerOpen(true)} menuOpen={drawerOpen} />
      <main className="min-w-0 flex-1">{children}</main>
      <Footer />
      <MobileBottomNav />

      {/* Mobile / tablet drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[95] xl:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} aria-label="Close menu" />
          <div className="drawer-enter absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-teal-100 shadow-2xl dark:border-teal-950">
            <PublicSidebar onNavigate={() => setDrawerOpen(false)} onClose={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
