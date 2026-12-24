import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center sm:py-24">
      <SearchX className="mx-auto h-12 w-12 text-teal-700 dark:text-teal-300" aria-hidden />
      <h1 className="mt-4 text-3xl font-black sm:text-4xl">Page not found</h1>
      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">The page or listing you&apos;re looking for doesn&apos;t exist or may have been removed.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/listings" className="btn-primary">Browse listings</Link>
        <Link href="/" className="btn-outline">Go home</Link>
      </div>
    </div>
  );
}
