"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

type Toast = { id: number; msg: string; type: "success" | "error" | "info" };
const ToastCtx = createContext<(msg: string, type?: Toast["type"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

/**
 * Single global theme source of truth.
 * The `dark` class is applied before first paint by the blocking init script
 * in app/layout.tsx (reads localStorage / prefers-color-scheme). This provider
 * only mirrors that class into React state after mount — so there is no flash,
 * no hydration mismatch (toggle icons render a placeholder until mounted),
 * and the choice persists across refresh/navigation via localStorage.
 */
type ThemeState = { dark: boolean; mounted: boolean; toggleTheme: () => void; setTheme: (dark: boolean) => void };
const ThemeCtx = createContext<ThemeState>({ dark: false, mounted: false, toggleTheme: () => {}, setTheme: () => {} });
export const useTheme = () => useContext(ThemeCtx);

const STORAGE_KEY = "bechedaw-theme";

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
  } catch {}
}

export default function Providers({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Sync React state with the class the init script already applied.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync with the pre-paint theme class
    setDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        const next = e.newValue === "dark";
        document.documentElement.classList.toggle("dark", next);
        setDark(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setTheme = useCallback((next: boolean) => {
    setDark(next);
    applyTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setDark((d) => {
      const next = !d;
      applyTheme(next);
      return next;
    });
  }, []);

  const push = useCallback((msg: string, type: Toast["type"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      <ThemeCtx.Provider value={{ dark, mounted, toggleTheme, setTheme }}>{children}</ThemeCtx.Provider>
      <div className="fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[140] flex flex-col gap-2 sm:inset-x-auto sm:right-4 sm:top-4 sm:w-[min(24rem,calc(100vw-2rem))]" role="status" aria-live="polite">
        {toasts.map((t) => {
          const Icon = t.type === "error" ? AlertCircle : t.type === "info" ? Info : CheckCircle2;
          return (
            <div key={t.id} className={`flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-lg ring-1 ring-black/10 ${t.type === "error" ? "bg-red-700" : t.type === "info" ? "bg-stone-700" : "bg-teal-700"}`}>
              <Icon className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden />
              <span className="min-w-0">{t.msg}</span>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}
