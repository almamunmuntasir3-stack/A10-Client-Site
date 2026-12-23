"use client";
import Link from "next/link";
import { fmtDate, StatusBadge } from "./ui";
import { bdt, type Order } from "@/lib/market";

export default function OrderTable({ orders, detailBase, showBuyer = false, showSeller = false }: { orders: Order[]; detailBase: string; showBuyer?: boolean; showSeller?: boolean }) {
  if (!orders.length) return null;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-teal-100 text-stone-500 dark:border-teal-950">
            <th className="px-4 py-3 font-medium">Order</th>
            <th className="px-4 py-3 font-medium">Product</th>
            {showBuyer && <th className="px-4 py-3 font-medium">Buyer</th>}
            {showSeller && <th className="px-4 py-3 font-medium">Seller</th>}
            <th className="px-4 py-3 font-medium">Amount</th>
            <th className="px-4 py-3 font-medium">Payment</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b border-teal-50 last:border-0 dark:border-teal-950/60">
              <td className="px-4 py-3 font-mono text-xs">#{o.id.slice(-8)}</td>
              <td className="px-4 py-3">
                <span className="flex items-center gap-2">
                  {o.listingImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={o.listingImage} alt="" className="h-9 w-11 rounded-lg object-cover" />
                  ) : null}
                  <span className="font-medium">{o.listingTitle || "Product"}</span>
                </span>
              </td>
              {showBuyer && <td className="px-4 py-3">{o.buyer?.name || "—"}</td>}
              {showSeller && <td className="px-4 py-3">{o.seller?.name || "—"}</td>}
              <td className="px-4 py-3 font-semibold">{bdt(o.amount)}</td>
              <td className="px-4 py-3"><StatusBadge status={o.paymentStatus} /></td>
              <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              <td className="px-4 py-3 text-stone-500">{fmtDate(o.createdAt)}</td>
              <td className="px-4 py-3">
                <Link href={`${detailBase}/${o.id}`} className="font-semibold text-teal-700 hover:underline dark:text-teal-300">Details</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
