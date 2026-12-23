import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <ShieldAlert className="mx-auto h-12 w-12 text-teal-700" aria-hidden />
      <h1 className="mt-4 text-3xl font-black">Access denied</h1>
      <p className="mt-2 text-sm text-stone-500">You don&apos;t have permission to view this page. Access is checked on the server for every account role.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/dashboard" className="btn-primary !py-2.5">Go to my dashboard</Link>
        <Link href="/" className="btn-outline !py-2.5">Go home</Link>
      </div>
    </div>
  );
}
