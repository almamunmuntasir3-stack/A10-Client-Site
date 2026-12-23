"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { fmtDate } from "./ui";

export default function NotificationBell() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const d = await apiFetch("/api/notifications/mine");
      setItems(d.items || []);
      setUnread(d.unread || 0);
    } catch { /* bell is non-critical */ }
  }, []);

  useEffect(() => {
    (async () => { await load(); })();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function openItem(n: any) {
    setOpen(false);
    try { await apiFetch(`/api/notifications/${n.id}/read`, { method: "PATCH", body: {} }); } catch {}
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
    setUnread((u) => Math.max(0, u - (n.isRead ? 0 : 1)));
    if (n.link) router.push(n.link);
  }

  async function readAll() {
    try { await apiFetch("/api/notifications/read-all", { method: "PATCH", body: {} }); } catch {}
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
    setUnread(0);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => { setOpen((o) => !o); if (!open) load(); }}
        aria-label={unread ? `${unread} unread notifications` : "Notifications"}
        aria-expanded={open}
        className="relative rounded-full border border-teal-100 p-2 hover:bg-teal-50 dark:border-teal-900 dark:hover:bg-teal-950"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-700 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="card absolute right-0 top-full z-50 mt-2 w-[min(360px,calc(100vw-2rem))] shadow-lg" role="menu" aria-label="Notifications">
          <div className="flex items-center justify-between border-b border-teal-100 px-4 py-2.5 dark:border-teal-950">
            <p className="text-sm font-bold">Notifications</p>
            {unread > 0 && <button onClick={readAll} className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300">Mark all read</button>}
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {items.length ? items.map((n) => (
              <li key={n.id}>
                <button onClick={() => openItem(n)} className={`block w-full px-4 py-3 text-left hover:bg-teal-50 dark:hover:bg-teal-950 ${n.isRead ? "" : "bg-teal-50/70 dark:bg-teal-950/60"}`} role="menuitem">
                  <span className="block text-sm font-semibold">{n.title}</span>
                  <span className="block text-xs text-stone-500">{n.message}</span>
                  <span className="mt-0.5 block text-[11px] text-stone-400">{fmtDate(n.createdAt)}</span>
                </button>
              </li>
            )) : (
              <li className="px-4 py-6 text-center text-sm text-stone-500">No notifications yet</li>
            )}
          </ul>
          <div className="border-t border-teal-100 px-4 py-2 dark:border-teal-950">
            <Link href="/dashboard" onClick={() => setOpen(false)} className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300">Open dashboard</Link>
          </div>
        </div>
      )}
    </div>
  );
}
