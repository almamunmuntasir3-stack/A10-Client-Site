"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { publicFetch } from "@/lib/api";
import ListingCard from "@/components/ListingCard";
import { EmptyState, ErrorState, ListingSkeleton, Pagination } from "@/components/ui";
import { CONDITIONS, type Category, type Listing, type Paged } from "@/lib/market";

function BrowseInner() {
  const sp = useSearchParams();
  const [search, setSearch] = useState(sp.get("search") || "");
  const [categoryId, setCategoryId] = useState(sp.get("categoryId") || "");
  const [condition, setCondition] = useState(sp.get("condition") || "");
  const [location, setLocation] = useState(sp.get("location") || "");
  const [minPrice, setMinPrice] = useState(sp.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(sp.get("maxPrice") || "");
  const [sort, setSort] = useState(sp.get("sort") || "newest");
  const [page, setPage] = useState(1);
  const [cats, setCats] = useState<Category[]>([]);
  const [data, setData] = useState<Paged<Listing> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    publicFetch("/api/categories").then((d: any) => setCats(d.items || [])).catch(() => setCats([]));
  }, []);

  async function load(p = page) {
    const params = new URLSearchParams({ page: String(p), limit: "12", sort });
    if (search.trim()) params.set("search", search.trim());
    if (categoryId) params.set("categoryId", categoryId);
    if (condition) params.set("condition", condition);
    if (location.trim()) params.set("location", location.trim());
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    try {
      setData(await publicFetch(`/api/listings?${params}`));
    } catch (e: any) {
      setError(e.message || "Could not load listings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    (async () => {
      await load(1);
      setPage(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, categoryId, condition, location, minPrice, maxPrice, sort]);

  function changePage(p: number) {
    setPage(p);
    load(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const filterCls = "input !py-2";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-black">Browse Listings</h1>
      <p className="mt-1 text-sm text-stone-500">Approved pre-owned products from community sellers. Search and filters run on the server.</p>

      <form
        className="card mt-6 grid gap-3 p-4 md:grid-cols-3 lg:grid-cols-6"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Listing filters"
      >
        <label className="lg:col-span-2">
          <span className="label mb-1">Search</span>
          <input className={filterCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Title, description, location…" />
        </label>
        <label>
          <span className="label mb-1">Category</span>
          <select className={filterCls} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">All categories</option>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label mb-1">Condition</span>
          <select className={filterCls} value={condition} onChange={(e) => setCondition(e.target.value)}>
            <option value="">Any condition</option>
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label mb-1">Location</span>
          <input className={filterCls} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Dhaka" />
        </label>
        <label>
          <span className="label mb-1">Sort by</span>
          <select className={filterCls} value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="popularity">Most popular</option>
          </select>
        </label>
        <label>
          <span className="label mb-1">Min price (৳)</span>
          <input className={filterCls} type="number" min="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0" />
        </label>
        <label>
          <span className="label mb-1">Max price (৳)</span>
          <input className={filterCls} type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any" />
        </label>
        <div className="flex items-end">
          <button
            type="button"
            className="btn-outline w-full !py-2"
            onClick={() => { setSearch(""); setCategoryId(""); setCondition(""); setLocation(""); setMinPrice(""); setMaxPrice(""); setSort("newest"); }}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden /> Clear filters
          </button>
        </div>
      </form>

      <div className="mt-8">
        {loading ? (
          <ListingSkeleton />
        ) : error ? (
          <ErrorState message={error} retry={() => load(page)} />
        ) : data && data.items.length ? (
          <>
            <p className="mb-4 text-sm text-stone-500">{data.total} listing{data.total === 1 ? "" : "s"} found</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {data.items.map((l) => <ListingCard key={l.id} listing={l} />)}
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={changePage} />
          </>
        ) : (
          <EmptyState title="No listings match your filters" hint="Try a different search term, category or price range." />
        )}
      </div>
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-stone-500">Loading listings…</div>}>
      <BrowseInner />
    </Suspense>
  );
}
