"use client";
import { useState, type ReactNode } from "react";

export function StatCard({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-teal-900/60 dark:text-teal-100/60">{label}</p>
      <p className="mt-1 text-3xl font-black text-teal-800 dark:text-teal-200">{value}</p>
      {hint && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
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

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-teal-200 p-10 text-center dark:border-teal-900">
      <p className="font-bold">{title}</p>
      {hint && <p className="mt-1 text-sm text-stone-500">{hint}</p>}
    </div>
  );
}

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:bg-red-950/40" role="alert">
      <p className="font-semibold text-red-800 dark:text-red-200">{message}</p>
      {retry && (
        <button onClick={retry} className="btn-outline mt-4 !py-2">
          Try again
        </button>
      )}
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading listings">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="card animate-pulse overflow-hidden">
          <div className="h-48 bg-teal-100 dark:bg-teal-900" />
          <div className="space-y-2 p-4">
            <div className="h-4 rounded bg-teal-100 dark:bg-teal-900" />
            <div className="h-4 w-2/3 rounded bg-teal-100 dark:bg-teal-900" />
            <div className="h-4 w-1/3 rounded bg-teal-100 dark:bg-teal-900" />
          </div>
        </div>
      ))}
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
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="card w-full max-w-md p-6">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-2 text-sm text-stone-500">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onCancel} className="btn-outline !py-2" disabled={busy}>
            Cancel
          </button>
          <button onClick={onConfirm} className="btn-danger" disabled={busy}>
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
      <button className="btn-outline !py-2" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span className="text-sm text-stone-500">
        Page {page} of {pages}
      </span>
      <button className="btn-outline !py-2" disabled={page >= pages} onClick={() => onChange(page + 1)}>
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
