import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentCancelledPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center sm:py-20">
      <div className="card p-6 sm:p-8">
        <XCircle className="mx-auto h-10 w-10 text-red-600" aria-hidden />
        <h1 className="mt-4 text-xl font-black">Payment cancelled</h1>
        <p className="mt-2 text-sm text-stone-500">No charge was confirmed. Any order you created stays unpaid in My Orders and can be paid or cancelled there.</p>
        <Link href="/dashboard/user/orders" className="btn-primary mt-6 !py-3">Go to My Orders</Link>
      </div>
    </div>
  );
}
