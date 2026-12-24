"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, CreditCard, Star, BadgeCheck, Sparkles, ArrowRight, ArrowUpRight, UserPlus, ListPlus, Handshake, PackageCheck, Users, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { publicFetch } from "@/lib/api";
import ListingCard from "@/components/ListingCard";
import { EmptyState, ErrorState, ListingSkeleton, Stars } from "@/components/ui";
import { categoryImageSrc, sellHrefFor, type Category, type Listing } from "@/lib/market";
import { useMe } from "@/lib/useMe";
import { useWishlistIds } from "@/lib/useWishlistIds";
import { getRecentlyViewed } from "@/lib/recentlyViewed";

export default function HomePage() {
  const router = useRouter();
  const [heroQuery, setHeroQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recent, setRecent] = useState<Listing[]>([]);
  const { me } = useMe();
  const { ids: wishlistIds, toggle: toggleWishlist } = useWishlistIds();
  const sellHref = sellHrefFor(me);

  async function load() {
    try {
      const [cats, list, rev] = await Promise.all([
        publicFetch("/api/categories"),
        publicFetch("/api/listings?featured=true&limit=8"),
        publicFetch("/api/reviews/top").catch(() => ({ items: [] })),
      ]);
      setCategories(cats.items || []);
      setFeatured(list.items || []);
      setReviews(rev.items || []);
    } catch (e: any) {
      setError(e.message || "Could not load the marketplace");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    // One-time read from browser storage after mount (no SSR mismatch).
    const t = setTimeout(() => setRecent(getRecentlyViewed()), 0);
    (async () => { await load(); })();
    return () => clearTimeout(t);
  }, []);

  // Same behaviour as the navbar search (hidden on this page): go to the
  // filtered listings for the query.
  function submitHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(heroQuery.trim() ? `/listings?search=${encodeURIComponent(heroQuery.trim())}` : "/listings");
  }

  return (
    <div>
      {/* Hero — solid mint panel left, lifestyle photo in its own right column */}
      <section className="px-3 pt-3 sm:px-5 sm:pt-5 lg:px-6" aria-label="Welcome to Notunbazar">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl shadow-sm ring-1 ring-teal-900/5 lg:grid-cols-[3fr_2fr] dark:ring-teal-800/40">
          <div className="flex min-w-0 flex-col justify-center bg-teal-100 p-6 sm:p-8 lg:p-10 dark:bg-[#1D2924]">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-teal-800 sm:text-xs dark:text-teal-300">
              Bangladesh&apos;s Community Marketplace
            </p>
            <h1 className="mt-3 text-3xl font-black leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl">
              <span className="block text-[#202B27] dark:text-white">Old treasures</span>
              <span className="block text-teal-700 dark:text-teal-300">New homes</span>
            </h1>
            <p className="mt-3 max-w-md text-base leading-relaxed text-stone-600 dark:text-stone-300">
              Buy and sell pre-loved items with ease. Turn what you no longer need into something someone else loves.
            </p>
            <form onSubmit={submitHeroSearch} role="search" className="relative mt-6 w-full">
              <label className="relative block">
                <span className="sr-only">Search listings</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-teal-700 dark:text-teal-300" aria-hidden />
                <input
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search products…"
                  className="input !rounded-full !py-3.5 !pl-12 !pr-14 text-base"
                />
              </label>
              <button type="submit" aria-label="Search listings" className="btn-primary absolute right-1.5 top-1/2 -translate-y-1/2 !p-2.5">
                <Search className="h-5 w-5" aria-hidden />
              </button>
            </form>
            {categories.length > 0 && (
              <div className="scrollbar-none mt-4 -mb-1 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                {categories.map((c) => (
                  <Link key={c.id} href={`/listings?categoryId=${c.id}`} className="chip shrink-0">
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/listings" className="btn-primary !px-6 !py-3">
                Browse items <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              {sellHref && (
                <Link href={sellHref} className="btn-outline !bg-white/70 !px-6 !py-3 dark:!bg-transparent">
                  Sell an item <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-stone-500 dark:text-stone-400">
              <Users className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-300" aria-hidden />
              Safe, simple, and built for Bangladesh.
            </p>
          </div>

          <div className="relative min-h-[170px] sm:min-h-[220px] lg:min-h-full">
            <Image
              src="/hero-home.jpg"
              alt="A bright, calm living room with wooden furniture and houseplants — pre-loved pieces given a second life"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover object-[65%_center] lg:object-[72%_center]"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        {error && (
          <div className="mt-8">
            <ErrorState message={error} retry={load} />
          </div>
        )}

        {/* Featured */}
        <section className="py-10 sm:py-12" aria-labelledby="featured-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="featured-heading" className="text-2xl font-black sm:text-3xl">Featured Listings</h2>
              <p className="mt-1 text-sm text-stone-500">Hand-picked approved listings from our community sellers.</p>
            </div>
            <Link href="/listings" className="shrink-0 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">
              View all →
            </Link>
          </div>
          <div className="mt-6">
            {loading ? (
              <ListingSkeleton />
            ) : featured.length ? (
              <div className="grid auto-rows-fr grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {featured.map((l) => (
                  <ListingCard
                    key={l.id}
                    listing={l}
                    wishlisted={wishlistIds ? wishlistIds.includes(l.id) : undefined}
                    onWishlist={toggleWishlist}
                  />
                ))}
              </div>
            ) : (
              <EmptyState title="No featured listings yet" hint="New approved listings will appear here. Browse all listings or be the first to sell." />
            )}
          </div>
        </section>

        {/* Recently viewed — stored only in this browser */}
        {recent.length > 0 && (
          <section className="pb-12" aria-labelledby="recent-heading">
            <h2 id="recent-heading" className="text-2xl font-black sm:text-3xl">Recently Viewed</h2>
            <div className="mt-6 grid auto-rows-fr grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {recent.slice(0, 8).map((l) => (
                <ListingCard
                  key={l.id}
                  listing={l}
                  wishlisted={wishlistIds ? wishlistIds.includes(l.id) : undefined}
                  onWishlist={toggleWishlist}
                />
              ))}
            </div>
          </section>
        )}

        {/* Categories */}
        <section className="pb-14" aria-labelledby="categories-heading">
          <h2 id="categories-heading" className="text-2xl font-black sm:text-3xl">Popular Categories</h2>
          <p className="mt-1 text-sm text-stone-500">Find pre-owned gems across the marketplace.</p>
          <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-32 animate-pulse" />)
              : categories.map((c) => (
                  <Link key={c.id} href={`/listings?categoryId=${c.id}`} className="card group overflow-hidden transition hover:shadow-md">
                    <span className="relative block h-24 overflow-hidden bg-teal-50 sm:h-28 dark:bg-teal-950">
                      <Image
                        src={categoryImageSrc(c)}
                        alt={c.name}
                        fill
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 16vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    </span>
                    <span className="block p-3.5">
                      <span className="block text-sm font-bold">{c.name}</span>
                      {c.description && <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-stone-500">{c.description}</span>}
                    </span>
                  </Link>
                ))}
          </div>
          {!loading && categories.length === 0 && <EmptyState title="No categories yet" hint="Categories are managed by the marketplace admin." />}
        </section>

        {/* How it works */}
        <section className="pb-14" aria-labelledby="how-heading">
          <h2 id="how-heading" className="text-center text-2xl font-black sm:text-3xl">How Notunbazar Works</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: UserPlus, title: "1. Create your account", text: "Sign up as a buyer or seller in under a minute." },
              { icon: ListPlus, title: "2. List or browse", text: "Sellers publish products for admin approval; buyers search, filter and compare." },
              { icon: CreditCard, title: "3. Secure transaction", text: "Pay through our verified payment gateway — orders confirm only after server-side verification." },
              { icon: PackageCheck, title: "4. Receive & review", text: "Get your product, mark the order delivered and leave a community review." },
            ].map((s) => (
              <div key={s.title} className="card p-6 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-700 text-white">
                  <s.icon className="h-6 w-6" aria-hidden />
                </span>
                <h3 className="mt-4 font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-stone-500">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why choose */}
        <section className="pb-14" aria-labelledby="why-heading">
          <h2 id="why-heading" className="text-center text-2xl font-black sm:text-3xl">Why Choose Notunbazar?</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { icon: BadgeCheck, title: "Verified Sellers", text: "Seller applications are reviewed by admins before selling." },
              { icon: ShieldCheck, title: "Moderated Listings", text: "Every listing is approved before it goes public." },
              { icon: CreditCard, title: "Secure Payments", text: "Gateway payments verified on the server, never faked." },
              { icon: Star, title: "Community Reviews", text: "Real reviews from delivered orders build trust." },
              { icon: Sparkles, title: "AI Shopping Assistant", text: "Describe what you need and get real matching listings." },
            ].map((s) => (
              <div key={s.title} className="card p-5 text-center">
                <s.icon className="mx-auto h-8 w-8 text-teal-700 dark:text-teal-300" aria-hidden />
                <h3 className="mt-3 font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-stone-500">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials — real reviews only */}
        {reviews.length > 0 && (
          <section className="pb-14" aria-labelledby="reviews-heading">
            <h2 id="reviews-heading" className="text-2xl font-black sm:text-3xl">Loved by the community</h2>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {reviews.slice(0, 3).map((r) => (
                <figure key={r.id} className="card p-6">
                  <Stars value={r.rating} />
                  <blockquote className="mt-3 text-sm leading-relaxed">“{r.comment}”</blockquote>
                  <figcaption className="mt-4 text-sm font-semibold">{r.reviewer?.name || "Community member"}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="mb-4 rounded-3xl bg-teal-800 px-6 py-12 text-center text-white">
          <Handshake className="mx-auto h-10 w-10" aria-hidden />
          <h2 className="mt-3 text-2xl font-black sm:text-3xl">Have something to sell?</h2>
          <p className="mx-auto mt-2 max-w-lg text-teal-100">Apply as a seller, get approved by our team, and reach thousands of buyers looking for quality pre-owned goods.</p>
          {sellHref && (
            <Link href={sellHref} className="btn-primary mt-6 !bg-white !px-6 !py-3 !text-teal-800 hover:!bg-teal-50">
              Start Selling
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
