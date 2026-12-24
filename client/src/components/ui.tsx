"use client";
import { useEffect, useId, useState, type ReactNode } from "react";
import { AlertCircle } from "lucide-react";

export function StatCard({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode }) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-stone-500 sm:text-sm dark:text-stone-400">{label}</p>
        {icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300" aria-hidden>
            {icon}
          </span>
        )}
      </div>
      <p className="mt-1 text-2xl font-black break-words text-teal-800 sm:text-3xl dark:text-teal-200">{value}</p>
      {hint && <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{hint}</p>}
    </div>
  );
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  approved: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100",
  active: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100",
  confirmed: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100",
  shipped: "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-100",
  delivered: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
  cancelled: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-200",
  refunded: "bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-100",
  sold: "bg-stone-800 text-white dark:bg-stone-200 dark:text-stone-800",
  paid: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-100",
  unpaid: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  failed: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
};

export function StatusBadge({ status }: { status?: string | null }) {
  if (!status) return null;
  return <span className={`badge ${STATUS_COLORS[status] || "bg-teal-50 text-teal-700"}`}>{status}</span>;
}

export function EmptyState({ title, hint, icon, action }: { title: string; hint?: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-teal-200 p-8 text-center sm:p-10 dark:border-teal-900">
      {icon && <div className="mb-3 flex justify-center text-teal-700 dark:text-teal-300">{icon}</div>}
      <p className="font-bold">{title}</p>
      {hint && <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{hint}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center sm:p-8 dark:border-red-900 dark:bg-red-950/40" role="alert">
      <AlertCircle className="mx-auto h-6 w-6 text-red-700 dark:text-red-300" aria-hidden />
      <p className="mt-2 font-semibold text-red-800 dark:text-red-200">{message}</p>
      {retry && (
        <button onClick={retry} className="btn-outline mt-4">
          Try again
        </button>
      )}
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="grid auto-rows-fr grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-label="Loading listings">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="card overflow-hidden" aria-hidden>
          <div className="aspect-[4/3] animate-pulse bg-teal-100 motion-reduce:animate-none dark:bg-teal-900" />
          <div className="animate-pulse space-y-2 p-4 motion-reduce:animate-none">
            <div className="h-4 rounded bg-teal-100 dark:bg-teal-900" />
            <div className="h-4 rounded bg-teal-100 dark:bg-teal-900" />
            <div className="h-4 w-2/3 rounded bg-teal-100 dark:bg-teal-900" />
            <div className="h-4 w-1/3 rounded bg-teal-100 dark:bg-teal-900" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ label, rows = 5 }: { label: string; rows?: number }) {
  return (
    <div className="table-wrap p-4" role="status" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div className="animate-pulse space-y-3 motion-reduce:animate-none" aria-hidden>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-teal-100/70 dark:bg-teal-900" />
        ))}
      </div>
    </div>
  );
}

export function Stars({ value, size = "text-base" }: { value: number; size?: string }) {
  return (
    <span className={`${size} tracking-tight`} aria-label={`${value} out of 5 stars`} role="img">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(value) ? "text-amber-500" : "text-stone-300 dark:text-stone-600"}>
          ★
        </span>
      ))}
    </span>
  );
}

export function Modal({ onClose, children, panelClassName = "", labelledBy }: { onClose: () => void; children: ReactNode; panelClassName?: string; labelledBy?: string }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-panel modal-enter ${panelClassName}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Yes, continue",
  busy,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const titleId = useId();
  return (
    <Modal onClose={() => !busy && onCancel()} labelledBy={titleId}>
      <div>
        <h2 id={titleId} className="text-lg font-bold">
          {title}
        </h2>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onCancel} className="btn-outline" disabled={busy} autoFocus>
            Cancel
          </button>
          <button onClick={onConfirm} className="btn-danger" disabled={busy}>
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button className="btn-outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span className="text-sm text-stone-500 dark:text-stone-400" aria-current="page">
        Page {page} of {pages}
      </span>
      <button className="btn-outline" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}

export function fmtDate(d?: string | null) {
  if (!d) return "—";
  const dt = new Date(d);
  return Number.isNaN(dt.getTime()) ? String(d) : dt.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function useConfirmState() {
  const [target, setTarget] = useState<string | null>(null);
  return { target, setTarget };
}

export { type ReactNode };
