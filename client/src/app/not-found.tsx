import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <SearchX className="mx-auto h-12 w-12 text-teal-700" aria-hidden />
      <h1 className="mt-4 text-3xl font-black">Page not found</h1>
      <p className="mt-2 text-sm text-stone-500">The page or listing you&apos;re looking for doesn&apos;t exist or may have been removed.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/listings" className="btn-primary !py-2.5">Browse listings</Link>
        <Link href="/" className="btn-outline !py-2.5">Go home</Link>
      </div>
    </div>
  );
}
