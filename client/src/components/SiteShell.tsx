"use client";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import PublicSidebar from "./PublicSidebar";
import TopHeader from "./TopHeader";
import Footer from "./Footer";

/**
 * App frame for public pages.
 * - Desktop (lg+): sidebar is hidden by default and overlays content when the
 *   cursor reaches the left edge (or the header menu button pins it open for
 *   keyboard/touch users). It closes on mouse-leave, Escape, its close button,
 *   or when focus leaves it. Content never shifts.
 * - Mobile/tablet: hamburger opens a drawer with overlay; background scroll
 *   is locked; outside click, Escape, or choosing a link closes it.
 * Dashboard routes keep their own role-based shell (DashboardShell).
 */
export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const isDashboard = pathname.startsWith("/dashboard");
  const desktopOpen = hoverOpen || pinned;

  // Route changes always reset the overlays (adjust state during render —
  // the React-recommended pattern for resetting state on navigation).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setDrawerOpen(false);
    setHoverOpen(false);
    setPinned(false);
  }

  // Escape closes overlays; body scroll locks while the mobile drawer is open.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setHoverOpen(false);
        setPinned(false);
      }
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

  function onMenuButton() {
    if (typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches) {
      setPinned((p) => !p);
    } else {
      setDrawerOpen(true);
    }
  }

  function closeDesktop() {
    setHoverOpen(false);
    setPinned(false);
  }

  if (isDashboard) {
    return (
      <>
        <main className="flex-1">{children}</main>
        <Footer />
      </>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Desktop: invisible left-edge hover zone (mouse users) */}
      <div
        className="fixed inset-y-0 left-0 z-[65] hidden w-3 lg:block"
        onMouseEnter={() => setHoverOpen(true)}
        aria-hidden="true"
      />

      {/* Desktop auto-hide sidebar (overlays content, never shifts layout) */}
      <aside
        id="bechedaw-site-sidebar"
        aria-label="Site sidebar"
        aria-hidden={!desktopOpen}
        {...(!desktopOpen ? ({ inert: true } as Record<string, unknown>) : {})}
        onMouseEnter={() => setHoverOpen(true)}
        onMouseLeave={() => setHoverOpen(false)}
        onFocus={() => setHoverOpen(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHoverOpen(false);
        }}
        className={`fixed inset-y-0 left-0 z-[70] hidden w-[260px] border-r border-teal-100 shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none lg:block dark:border-teal-950 ${
          desktopOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <PublicSidebar onClose={closeDesktop} />
      </aside>

      <TopHeader onMenu={onMenuButton} menuOpen={desktopOpen || drawerOpen} />
      <main className="min-w-0 flex-1">{children}</main>
      <Footer />

      {/* Mobile / tablet drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} aria-label="Close menu" />
          <div className="drawer-enter absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-teal-100 shadow-2xl dark:border-teal-950">
            <PublicSidebar onNavigate={() => setDrawerOpen(false)} onClose={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
