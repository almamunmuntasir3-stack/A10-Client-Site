"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { publicFetch } from "@/lib/api";
import { EmptyState, ErrorState } from "@/components/ui";
import { categoryImageSrc, type Category } from "@/lib/market";

export default function CategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      const d = await publicFetch("/api/categories");
      setCats(d.items || []);
    } catch (e: any) { setError(e.message || "Could not load categories"); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    (async () => { await load(); })();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-black">Categories</h1>
      <p className="mt-1 text-sm text-stone-500">Browse the marketplace by category.</p>
      <div className="mt-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-44 animate-pulse" />)}</div>
        ) : error ? (
          <ErrorState message={error} retry={load} />
        ) : cats.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cats.map((c) => (
              <Link key={c.id} href={`/listings?categoryId=${c.id}`} className="card group overflow-hidden transition hover:shadow-md">
                <span className="relative block h-44 overflow-hidden bg-teal-50 dark:bg-teal-950">
                  <Image
                    src={categoryImageSrc(c)}
                    alt={c.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                </span>
                <div className="p-5">
                  <h2 className="flex items-center justify-between font-bold">{c.name} <ArrowRight className="h-4 w-4 text-teal-700 transition group-hover:translate-x-1" aria-hidden /></h2>
                  {c.description && <p className="mt-1 text-sm text-stone-500">{c.description}</p>}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title="No categories yet" hint="The admin hasn't added categories yet." />
        )}
      </div>
    </div>
  );
}
