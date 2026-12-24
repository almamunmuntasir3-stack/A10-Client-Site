"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, SlidersHorizontal, X } from "lucide-react";
import { publicFetch } from "@/lib/api";
import ListingCard from "@/components/ListingCard";
import { EmptyState, ErrorState, ListingSkeleton, Pagination } from "@/components/ui";
import { CONDITIONS, type Category, type Listing, type Paged } from "@/lib/market";
import { useWishlistIds } from "@/lib/useWishlistIds";

function BrowseInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState(sp.get("search") || "");
  const [categoryId, setCategoryId] = useState(sp.get("categoryId") || "");
  const [condition, setCondition] = useState(sp.get("condition") || "");
  const [location, setLocation] = useState(sp.get("location") || "");
  const [minPrice, setMinPrice] = useState(sp.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(sp.get("maxPrice") || "");
  const [sort, setSort] = useState(sp.get("sort") || "newest");
  const [page, setPage] = useState(() => {
    const p = parseInt(sp.get("page") || "1", 10);
    return Number.isNaN(p) || p < 1 ? 1 : p;
  });
  const [cats, setCats] = useState<Category[]>([]);
  const [data, setData] = useState<Paged<Listing> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const { ids: wishlistIds, toggle: toggleWishlist } = useWishlistIds();

  // Filters live in the URL. Local state mirrors it; when the URL changes
  // from outside (header search, back/forward, shared links) re-sync from it.
  const [lastPushed, setLastPushed] = useState("");
  const spString = sp.toString();
  const [prevSpString, setPrevSpString] = useState(spString);
  if (spString !== prevSpString) {
    setPrevSpString(spString);
    if (spString !== lastPushed) {
      setSearch(sp.get("search") || "");
      setCategoryId(sp.get("categoryId") || "");
      setCondition(sp.get("condition") || "");
      setLocation(sp.get("location") || "");
      setMinPrice(sp.get("minPrice") || "");
      setMaxPrice(sp.get("maxPrice") || "");
      setSort(sp.get("sort") || "newest");
      const p = parseInt(sp.get("page") || "1", 10);
      setPage(Number.isNaN(p) || p < 1 ? 1 : p);
    }
  }

  useEffect(() => {
    publicFetch("/api/categories").then((d: any) => setCats(d.items || [])).catch(() => setCats([]));
  }, []);

  // Push filter state into the URL (debounced so typing stays smooth).
  useEffect(() => {
    const t = setTimeout(() => {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (categoryId) qs.set("categoryId", categoryId);
      if (condition) qs.set("condition", condition);
      if (location.trim()) qs.set("location", location.trim());
      if (minPrice) qs.set("minPrice", minPrice);
      if (maxPrice) qs.set("maxPrice", maxPrice);
      if (sort !== "newest") qs.set("sort", sort);
      if (page > 1) qs.set("page", String(page));
      const qsString = qs.toString();
      setLastPushed(qsString);
      if (qsString !== sp.toString()) {
        router.replace(qsString ? `/listings?${qsString}` : "/listings", { scroll: false });
      }
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, categoryId, condition, location, minPrice, maxPrice, sort, page]);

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
      await load(page);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, categoryId, condition, location, minPrice, maxPrice, sort, page]);

  // Mobile filter sheet: Escape closes, body scroll locks while open.
  useEffect(() => {
    if (!sheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSheetOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  function changePage(p: number) {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearFilters() {
    setSearch("");
    setCategoryId("");
    setCondition("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  }

  const filterCls = "input";
  const filterFields = (
    <div className="space-y-4">
      <label className="block">
        <span className="label mb-1">Category</span>
        <select className={filterCls} value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}>
          <option value="">All categories</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label mb-1">Condition</span>
        <select className={filterCls} value={condition} onChange={(e) => { setCondition(e.target.value); setPage(1); }}>
          <option value="">Any condition</option>
          {CONDITIONS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label mb-1">Location</span>
        <input className={filterCls} value={location} onChange={(e) => { setLocation(e.target.value); setPage(1); }} placeholder="e.g. Dhaka" />
      </label>
      <label className="block">
        <span className="label mb-1">Sort by</span>
        <select className={filterCls} value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="popularity">Most popular</option>
        </select>
      </label>
      <label className="block">
        <span className="label mb-1">Min price (৳)</span>
        <input className={filterCls} type="number" min="0" inputMode="numeric" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} placeholder="0" />
      </label>
      <label className="block">
        <span className="label mb-1">Max price (৳)</span>
        <input className={filterCls} type="number" min="0" inputMode="numeric" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} placeholder="Any" />
      </label>
    </div>
  );

  const filterChips: { key: string; label: string; clear: () => void }[] = [];
  if (search.trim()) filterChips.push({ key: "search", label: `Search: ${search.trim()}`, clear: () => { setSearch(""); setPage(1); } });
  if (categoryId) filterChips.push({ key: "category", label: `Category: ${cats.find((c) => c.id === categoryId)?.name || categoryId}`, clear: () => { setCategoryId(""); setPage(1); } });
  if (condition) filterChips.push({ key: "condition", label: `Condition: ${CONDITIONS.find((c) => c.value === condition)?.label || condition}`, clear: () => { setCondition(""); setPage(1); } });
  if (location.trim()) filterChips.push({ key: "location", label: `Location: ${location.trim()}`, clear: () => { setLocation(""); setPage(1); } });
  if (minPrice) filterChips.push({ key: "min", label: `Min price (৳): ${minPrice}`, clear: () => { setMinPrice(""); setPage(1); } });
  if (maxPrice) filterChips.push({ key: "max", label: `Max price (৳): ${maxPrice}`, clear: () => { setMaxPrice(""); setPage(1); } });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10">
      <h1 className="text-3xl font-black">Browse Listings</h1>
      <p className="mt-1 text-sm text-stone-500">Approved pre-owned products from community sellers. Search and filters run on the server.</p>

      {/* Mobile: filter + sort entry points */}
      <div className="mt-5 flex gap-2 lg:hidden">
        <button type="button" className="btn-outline flex-1" onClick={() => setSheetOpen(true)}>
          <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters
        </button>
        <button type="button" className="btn-outline flex-1" onClick={() => setSheetOpen(true)}>
          <ArrowUpDown className="h-4 w-4" aria-hidden /> Sort by
        </button>
      </div>

      {filterChips.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
          {filterChips.map((chip) => (
            <span key={chip.key} className="chip">
              {chip.label}
              <button
                type="button"
                onClick={chip.clear}
                aria-label={`Remove ${chip.label.toLowerCase()}`}
                className="ml-0.5 inline-flex min-h-8 min-w-8 items-center justify-center rounded-full hover:bg-teal-50 dark:hover:bg-teal-950"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Desktop: left filter sidebar */}
        <aside className="card sticky top-24 hidden p-5 lg:block" aria-label="Listing filters">
          {filterFields}
          <button
            type="button"
            className="btn-outline mt-5 w-full"
            onClick={clearFilters}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden /> Clear filters
          </button>
        </aside>

        <div className="min-w-0">
          {loading ? (
            <ListingSkeleton />
          ) : error ? (
            <ErrorState message={error} retry={() => load(page)} />
          ) : data && data.items.length ? (
            <>
              <p className="mb-4 text-sm text-stone-500">{data.total} listing{data.total === 1 ? "" : "s"} found</p>
              <div className="grid auto-rows-fr grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {data.items.map((l) => (
                  <ListingCard
                    key={l.id}
                    listing={l}
                    wishlisted={wishlistIds ? wishlistIds.includes(l.id) : undefined}
                    onWishlist={toggleWishlist}
                  />
                ))}
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={changePage} />
            </>
          ) : (
            <EmptyState title="No listings match your filters" hint="Try a different search term, category or price range." />
          )}
        </div>
      </div>

      {/* Mobile: bottom-sheet filters */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button className="absolute inset-0 bg-black/50" onClick={() => setSheetOpen(false)} aria-label="Close filters" />
          <div className="sheet-enter absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl dark:bg-[#1d2924]">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-teal-100 dark:bg-teal-900" aria-hidden />
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <SlidersHorizontal className="h-5 w-5 text-teal-700 dark:text-teal-300" aria-hidden /> Filters
              </h2>
              <button type="button" className="icon-btn" onClick={() => setSheetOpen(false)} aria-label="Close filters">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="mt-4">{filterFields}</div>
            <div className="mt-6 flex gap-3">
              <button type="button" className="btn-outline flex-1" onClick={clearFilters}>
                Clear filters
              </button>
              <button type="button" className="btn-primary flex-1" onClick={() => setSheetOpen(false)}>
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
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
