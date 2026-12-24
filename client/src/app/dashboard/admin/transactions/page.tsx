"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { ConfirmDialog, EmptyState, ErrorState, Pagination, StatusBadge, TableSkeleton, fmtDate } from "@/components/ui";
import { bdt } from "@/lib/market";

export default function AdminTransactionsPage() {
  const toast = useToast();
  const [data, setData] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [refundFor, setRefundFor] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (p = page) => {
    const params = new URLSearchParams({ page: String(p), limit: "15" });
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    try { setData(await apiFetch(`/api/payments/admin/all?${params}`)); }
    catch (e: any) { setError(e.message || "Could not load transactions"); }
  }, [page, search, status]);

  useEffect(() => {
    (async () => {
      await load(1);
      setPage(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status]);

  async function refund() {
    if (!refundFor) return;
    setBusy(true);
    try {
      await apiFetch(`/api/payments/admin/${refundFor.id}/refund`, { method: "POST", body: {} });
      toast("Refund processed via Stripe");
      setRefundFor(null);
      await load(page);
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusy(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-black">Transactions</h1>
      <p className="mt-1 text-sm text-stone-500">All payment-gateway records. Only verified paid payments count as revenue.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="min-w-0 flex-1 basis-full sm:basis-auto sm:min-w-52"><span className="sr-only">Search transactions</span><input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transaction or order ID…" /></label>
        <label className="w-full sm:w-auto"><span className="sr-only">Status</span>
          <select className="input sm:!w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="failed">Failed</option><option value="refunded">Refunded</option>
          </select>
        </label>
      </div>

      <div className="mt-5">
        {error ? <ErrorState message={error} retry={() => load(page)} />
          : !data ? <TableSkeleton label="Loading transactions…" />
          : data.items.length ? (
            <>
              {/* Mobile: one card per transaction */}
              <div className="space-y-3 md:hidden">
                {data.items.map((p: any) => (
                  <article key={p.id} className="card p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-lg font-black text-teal-800 dark:text-teal-200">{bdt(p.amount)}</p>
                      <StatusBadge status={p.status} />
                      <Link href={`/dashboard/admin/orders/${p.orderId}`} className="ml-auto font-mono text-xs text-teal-700 underline dark:text-teal-300">#{String(p.orderId).slice(-8)}</Link>
                    </div>
                    <dl className="mt-3 space-y-1.5 text-sm">
                      <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500">Transaction</dt><dd className="min-w-0 font-mono text-xs break-all">{p.transactionId}</dd></div>
                      <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500">Buyer</dt><dd className="min-w-0 break-words">{p.buyer?.name || "—"}</dd></div>
                      <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500">Seller</dt><dd className="min-w-0 break-words">{p.seller?.name || "—"}</dd></div>
                      <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500">Method</dt><dd className="capitalize">{p.method || "stripe"}</dd></div>
                      <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500">Date</dt><dd className="text-stone-500 dark:text-stone-400">{fmtDate(p.createdAt)}</dd></div>
                    </dl>
                    {p.status === "paid" && (
                      <button className="btn-outline mt-3 w-full" onClick={() => setRefundFor(p)}>Refund</button>
                    )}
                  </article>
                ))}
              </div>

              <div className="table-wrap hidden md:block">
                <table className="table min-w-[820px]">
                  <thead><tr className="border-b border-teal-100 text-stone-500 dark:border-teal-950"><th className="px-4 py-3 font-medium">Transaction</th><th className="px-4 py-3 font-medium">Order</th><th className="px-4 py-3 font-medium">Buyer</th><th className="px-4 py-3 font-medium">Seller</th><th className="px-4 py-3 font-medium">Amount</th><th className="px-4 py-3 font-medium">Method</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Date</th><th className="px-4 py-3 font-medium">Action</th></tr></thead>
                  <tbody>
                    {data.items.map((p: any) => (
                      <tr key={p.id} className="border-b border-teal-50 last:border-0 dark:border-teal-950/60">
                        <td className="px-4 py-3 font-mono text-xs">{p.transactionId}</td>
                        <td className="px-4 py-3"><Link href={`/dashboard/admin/orders/${p.orderId}`} className="font-mono text-xs text-teal-700 underline dark:text-teal-300">#{String(p.orderId).slice(-8)}</Link></td>
                        <td className="px-4 py-3">{p.buyer?.name || "—"}</td>
                        <td className="px-4 py-3">{p.seller?.name || "—"}</td>
                        <td className="px-4 py-3 font-semibold">{bdt(p.amount)}</td>
                        <td className="px-4 py-3 capitalize">{p.method || "stripe"}</td>
                        <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                        <td className="px-4 py-3 text-stone-500">{fmtDate(p.createdAt)}</td>
                        <td className="px-4 py-3">{p.status === "paid" && <button className="btn-outline !px-3" onClick={() => setRefundFor(p)}>Refund</button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={(p) => { setPage(p); load(p); }} />
            </>
          ) : <EmptyState title="No transactions yet" hint="Gateway payments will appear here after buyers check out." />}
      </div>

      {refundFor && (
        <ConfirmDialog title="Refund this payment?" message={`A Stripe refund of ${bdt(refundFor.amount)} will be issued for transaction ${refundFor.transactionId}.`} confirmLabel="Process refund" busy={busy} onCancel={() => setRefundFor(null)} onConfirm={refund} />
      )}
    </div>
  );
}
