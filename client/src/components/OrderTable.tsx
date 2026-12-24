"use client";
import Link from "next/link";
import { fmtDate, StatusBadge } from "./ui";
import { bdt, type Order } from "@/lib/market";

export default function OrderTable({ orders, detailBase, showBuyer = false, showSeller = false }: { orders: Order[]; detailBase: string; showBuyer?: boolean; showSeller?: boolean }) {
  if (!orders.length) return null;
  return (
    <>
      {/* Mobile: one card per order */}
      <div className="space-y-3 md:hidden">
        {orders.map((o) => (
          <article key={o.id} className="card p-4">
            <div className="flex items-center gap-3">
              {o.listingImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={o.listingImage} alt="" className="h-12 w-14 shrink-0 rounded-lg object-cover" />
              ) : null}
              <p className="min-w-0 flex-1 font-semibold">{o.listingTitle || "Product"}</p>
              <p className="shrink-0 font-black text-teal-800 dark:text-teal-200">{bdt(o.amount)}</p>
            </div>
            {showBuyer && <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Buyer: {o.buyer?.name || "—"}</p>}
            {showSeller && <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Seller: {o.seller?.name || "—"}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-xs text-stone-500 dark:text-stone-400">#{o.id.slice(-8)}</span>
              <StatusBadge status={o.paymentStatus} />
              <StatusBadge status={o.status} />
              <span className="text-xs text-stone-500 dark:text-stone-400">{fmtDate(o.createdAt)}</span>
              <Link href={`${detailBase}/${o.id}`} className="ml-auto inline-flex min-h-11 items-center font-semibold text-teal-700 hover:underline dark:text-teal-300">Details</Link>
            </div>
          </article>
        ))}
      </div>

      {/* Desktop/tablet: table */}
      <div className="table-wrap hidden md:block">
        <table className="table min-w-[640px]">
          <thead>
            <tr>
              <th>Order</th>
              <th>Product</th>
              {showBuyer && <th>Buyer</th>}
              {showSeller && <th>Seller</th>}
              <th>Amount</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Date</th>
              <th><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="font-mono text-xs">#{o.id.slice(-8)}</td>
                <td>
                  <span className="flex items-center gap-2">
                    {o.listingImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={o.listingImage} alt="" className="h-9 w-11 rounded-lg object-cover" />
                    ) : null}
                    <span className="font-medium">{o.listingTitle || "Product"}</span>
                  </span>
                </td>
                {showBuyer && <td>{o.buyer?.name || "—"}</td>}
                {showSeller && <td>{o.seller?.name || "—"}</td>}
                <td className="font-semibold">{bdt(o.amount)}</td>
                <td><StatusBadge status={o.paymentStatus} /></td>
                <td><StatusBadge status={o.status} /></td>
                <td className="text-stone-500 dark:text-stone-400">{fmtDate(o.createdAt)}</td>
                <td>
                  <Link href={`${detailBase}/${o.id}`} className="font-semibold text-teal-700 hover:underline dark:text-teal-300">Details</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
