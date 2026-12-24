"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Heart, MapPin, Eye, ShieldCheck, ShoppingBag, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { apiFetch, publicFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useMe } from "@/lib/useMe";
import { useToast } from "@/components/Providers";
import ListingCard from "@/components/ListingCard";
import { ErrorState, Stars, StatusBadge } from "@/components/ui";
import { bdt, conditionLabel, type Listing } from "@/lib/market";
import { recordRecentlyViewed } from "@/lib/recentlyViewed";
import { useWishlistIds } from "@/lib/useWishlistIds";

function DetailInner() {
  const params = useParams();
  const id = String(params.id);
  const router = useRouter();
  const sp = useSearchParams();
  const toast = useToast();
  const { data: session } = useSession();
  const { me } = useMe();

  const [listing, setListing] = useState<(Listing & { related?: Listing[] }) | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imgIdx, setImgIdx] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [buying, setBuying] = useState(false);
  const [showBuy, setShowBuy] = useState(false);
  const [ship, setShip] = useState({ name: "", phone: "", address: "", city: "", postalCode: "", notes: "" });
  const [verifying, setVerifying] = useState(sp.get("payment") === "success");
  const touchXRef = useRef<number | null>(null);
  const { ids: wishlistIds, toggle: toggleWishlist } = useWishlistIds();

  useEffect(() => {
    (async () => {
      try {
        const d = await apiFetch(`/api/listings/${id}`, { auth: !!session });
        setListing(d);
        recordRecentlyViewed(d);
        setWishlisted(!!me?.wishlist?.includes(id));
        const rev = await publicFetch(`/api/reviews/listing/${id}`).catch(() => ({ items: [] }));
        setReviews(rev.items || []);
      } catch (e: any) {
        setError(e.message || "Listing not found");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (me) {
      // One-time prefill of the checkout form from the loaded profile (not a fetch cascade).
      // eslint-disable-next-line react-hooks/set-state-in-effect -- prefill once when the profile arrives
      setShip((s) => ({ ...s, name: s.name || me.name || "", phone: s.phone || me.phone || "", address: s.address || me.address || "" }));
    }
  }, [me]);

  // After Stripe redirect, poll the order until the webhook confirms payment (never mark paid here).
  useEffect(() => {
    if (!verifying || !session) return;
    let tries = 0;
    const t = setInterval(async () => {
      tries++;
      try {
        const mine: any = await apiFetch("/api/orders/mine?limit=5");
        const paid = (mine.items || []).find((o: any) => o.paymentStatus === "paid" && o.listingId === id);
        if (paid) {
          clearInterval(t);
          setVerifying(false);
          toast("Payment confirmed — your order is confirmed!");
          router.push(`/dashboard/user/orders/${paid.id}`);
        } else if (tries > 12) {
          clearInterval(t);
          setVerifying(false);
          toast("Still verifying with the payment gateway. Check My Orders shortly.", "info");
        }
      } catch { /* keep polling */ }
    }, 3000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verifying, session, id]);

  async function toggleWish() {
    if (!session) { router.push(`/login?redirect=/listings/${id}`); return; }
    try {
      if (wishlisted) {
        await apiFetch(`/api/users/me/wishlist/${id}`, { method: "DELETE" });
        setWishlisted(false);
        toast("Removed from wishlist", "info");
      } else {
        await apiFetch("/api/users/me/wishlist", { method: "POST", body: { listingId: id } });
        setWishlisted(true);
        toast("Saved to wishlist");
      }
    } catch (e: any) { toast(e.message, "error"); }
  }

  async function buyNow(e: React.FormEvent) {
    e.preventDefault();
    if (buying) return;
    if (!session) { router.push(`/login?redirect=/listings/${id}`); return; }
    if (!ship.name.trim() || !ship.phone.trim() || !ship.address.trim()) { toast("Name, phone and address are required for delivery", "error"); return; }
    if (!ship.city.trim()) { toast("City is required for delivery", "error"); return; }
    setBuying(true);
    try {
      const order: any = await apiFetch("/api/orders", { method: "POST", body: { listingId: id, shippingAddress: ship } });
      const checkout: any = await apiFetch("/api/payments/create-checkout-session", { method: "POST", body: { orderId: order.id } });
      toast("Redirecting to secure payment…", "info");
      window.location.href = checkout.url;
    } catch (err: any) {
      setBuying(false);
      // If the order was created but Stripe is unavailable, the server message explains the saved unpaid order.
      toast(err.message || "Could not start checkout", "error");
      if (err.data?.orderId) router.push(`/dashboard/user/orders/${err.data.orderId}`);
    }
  }

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-16 text-center text-stone-500">Loading listing…</div>;
  if (error || !listing) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState message={error || "Listing not found"} retry={() => window.location.reload()} /></div>;

  const isOwn = me && listing.sellerId === me.id;
  const sold = listing.status === "sold";
  const images = listing.images?.length ? listing.images : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-28 sm:py-10 lg:pb-10">
      {verifying && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm font-medium text-teal-900 dark:bg-teal-950 dark:text-teal-100" role="status">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Verifying your payment with the gateway — this usually takes a few seconds…
        </div>
      )}
      {sp.get("payment") === "cancelled" && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="status">
          Payment was cancelled. Your order (if created) remains unpaid in <Link href="/dashboard/user/orders" className="font-semibold underline">My Orders</Link> and can be paid later.
        </div>
      )}

      <nav className="text-sm text-stone-500" aria-label="Breadcrumb">
        <Link href="/listings" className="hover:text-teal-700">Listings</Link> /{" "}
        <Link href={`/listings?categoryId=${listing.categoryId}`} className="hover:text-teal-700">{listing.categoryName || "Category"}</Link> / <span className="text-stone-800 dark:text-stone-100">{listing.title}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <div
            className="card relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]"
            onTouchStart={(e) => { touchXRef.current = e.touches[0]?.clientX ?? null; }}
            onTouchEnd={(e) => {
              const startX = touchXRef.current;
              touchXRef.current = null;
              if (startX === null || images.length < 2) return;
              const dx = (e.changedTouches[0]?.clientX ?? startX) - startX;
              if (dx <= -40) setImgIdx((i) => (i + 1) % images.length);
              else if (dx >= 40) setImgIdx((i) => (i - 1 + images.length) % images.length);
            }}
          >
            {images.length ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[imgIdx]} alt={listing.title} className="h-full w-full object-cover" draggable={false} />
            ) : (
              <div className="flex h-full items-center justify-center bg-teal-50 text-6xl font-black text-teal-700 dark:bg-teal-950">{listing.title[0]}</div>
            )}
            {!sold && !isOwn && (
              <button
                onClick={toggleWish}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={wishlisted}
                className="absolute right-3 top-3 flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/95 text-teal-800 shadow-sm lg:hidden"
              >
                <Heart className={`h-5 w-5 ${wishlisted ? "fill-teal-700 text-teal-700" : ""}`} aria-hidden />
              </button>
            )}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-teal-900 shadow-sm"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button
                  onClick={() => setImgIdx((i) => (i + 1) % images.length)}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-teal-900 shadow-sm"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
                <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
                  {images.map((src, i) => (
                    <button
                      key={src + i}
                      onClick={() => setImgIdx(i)}
                      aria-label={`View image ${i + 1}`}
                      aria-current={i === imgIdx}
                      className={`min-h-6 min-w-6 rounded-full p-1.5 ${i === imgIdx ? "bg-white" : "bg-white/50"}`}
                    >
                      <span className={`block h-2 w-2 rounded-full ${i === imgIdx ? "bg-teal-700" : "bg-white/80"}`} aria-hidden />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((src, i) => (
                <button key={src + i} onClick={() => setImgIdx(i)} aria-label={`View image ${i + 1}`} className={`shrink-0 rounded-xl border-2 ${i === imgIdx ? "border-teal-600" : "border-transparent"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-20 w-24 rounded-lg object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-100">{conditionLabel(listing.condition)}</span>
            <StatusBadge status={listing.status} />
            <span className="inline-flex items-center gap-1 text-xs text-stone-500"><Eye className="h-3.5 w-3.5" aria-hidden /> {listing.views} views</span>
          </div>
          <h1 className="mt-3 text-3xl font-black">{listing.title}</h1>
          <p className="mt-2 text-3xl font-black text-teal-800 dark:text-teal-200">{bdt(listing.price)}</p>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-stone-600 dark:text-stone-300">{listing.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="card p-3"><dt className="text-stone-500">Category</dt><dd className="font-semibold">{listing.categoryName || "—"}</dd></div>
            <div className="card p-3"><dt className="text-stone-500">Condition</dt><dd className="font-semibold">{conditionLabel(listing.condition)}</dd></div>
            <div className="card p-3"><dt className="text-stone-500">Location</dt><dd className="flex items-center gap-1 font-semibold"><MapPin className="h-4 w-4" aria-hidden />{listing.location}</dd></div>
            <div className="card p-3"><dt className="text-stone-500">Availability</dt><dd className="font-semibold">{sold ? "Sold" : "Available"}</dd></div>
          </dl>

          {listing.seller && (
            <div className="card mt-6 flex items-center gap-4 p-4">
              {listing.seller.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={listing.seller.image} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 font-black text-teal-800">{listing.seller.name[0]?.toUpperCase()}</span>
              )}
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-bold"><ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden /> {listing.seller.name}</p>
                {listing.sellerRating != null ? (
                  <p className="flex items-center gap-1.5 text-sm text-stone-500"><Stars value={listing.sellerRating} /> {listing.sellerRating} ({listing.sellerReviewCount} reviews)</p>
                ) : (
                  <p className="text-sm text-stone-500">New seller — no reviews yet</p>
                )}
              </div>
            </div>
          )}

          {!sold && !isOwn && (
            <div className="mt-6 hidden flex-wrap gap-3 lg:flex">
              <button className="btn-primary !px-6 !py-3" disabled={buying} onClick={() => (session ? setShowBuy((s) => !s) : router.push(`/login?redirect=/listings/${id}`))}>
                <ShoppingBag className="h-4 w-4" aria-hidden /> Buy Now
              </button>
              <button className="btn-outline !px-5 !py-3" onClick={toggleWish} aria-pressed={wishlisted}>
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-teal-700 text-teal-700" : ""}`} aria-hidden /> {wishlisted ? "Wishlisted" : "Add to Wishlist"}
              </button>
            </div>
          )}
          {isOwn && <p className="mt-6 rounded-xl bg-teal-50 p-3 text-sm text-teal-900 dark:bg-teal-950">This is your listing. <Link href={`/dashboard/seller/listings/${id}/edit`} className="font-semibold underline">Edit it</Link> from your seller dashboard.</p>}
          {sold && <p className="mt-6 rounded-xl bg-stone-100 p-3 text-sm dark:bg-stone-800">This item has been sold.</p>}

          {showBuy && !sold && (
            <div id="checkout" className="mt-6 grid scroll-mt-24 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
              <form onSubmit={buyNow} className="card space-y-3 p-5" aria-label="Checkout">
                <h2 className="font-bold">Confirm shipping details</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label><span className="label mb-1">Full name *</span><input className="input" value={ship.name} onChange={(e) => setShip({ ...ship, name: e.target.value })} required autoComplete="name" /></label>
                  <label><span className="label mb-1">Phone *</span><input type="tel" inputMode="tel" className="input" value={ship.phone} onChange={(e) => setShip({ ...ship, phone: e.target.value })} required autoComplete="tel" /></label>
                </div>
                <label><span className="label mb-1">Address *</span><input className="input" value={ship.address} onChange={(e) => setShip({ ...ship, address: e.target.value })} required autoComplete="street-address" /></label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label><span className="label mb-1">City *</span><input className="input" value={ship.city} onChange={(e) => setShip({ ...ship, city: e.target.value })} required autoComplete="address-level2" /></label>
                  <label><span className="label mb-1">Postal code</span><input className="input" inputMode="numeric" value={ship.postalCode} onChange={(e) => setShip({ ...ship, postalCode: e.target.value })} autoComplete="postal-code" /></label>
                </div>
                <label><span className="label mb-1">Delivery notes</span><textarea className="input" rows={2} value={ship.notes} onChange={(e) => setShip({ ...ship, notes: e.target.value })} /></label>
                <button className="btn-primary w-full !py-3" disabled={buying}>{buying ? "Creating order…" : `Proceed to Payment — ${bdt(listing.price)}`}</button>
              </form>

              <div className="card p-5 lg:sticky lg:top-24" aria-label="Order Summary">
                <h2 className="font-bold">Order Summary</h2>
                <div className="mt-3 flex items-center gap-3">
                  {images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={images[0]} alt="" className="h-14 w-16 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-lg font-black text-teal-700 dark:bg-teal-950">{listing.title[0]}</span>
                  )}
                  <p className="line-clamp-2 min-w-0 text-sm font-semibold">{listing.title}</p>
                </div>
                <dl className="mt-4 space-y-1.5 border-t border-teal-100 pt-3 text-sm dark:border-teal-950">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-stone-500">Condition</dt>
                    <dd className="font-semibold">{conditionLabel(listing.condition)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-stone-500">Location</dt>
                    <dd className="flex items-center gap-1 font-semibold"><MapPin className="h-4 w-4" aria-hidden />{listing.location}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1 text-base">
                    <dt className="font-bold">Total</dt>
                    <dd className="font-black text-teal-800 dark:text-teal-200">{bdt(listing.price)}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">Total: <strong>{bdt(listing.price)}</strong> (from the listing — the server re-checks the price before creating your order). You&apos;ll be redirected to secure payment.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {reviews.length > 0 && (
        <section className="mt-14" aria-labelledby="listing-reviews">
          <h2 id="listing-reviews" className="text-xl font-black">Reviews for this product</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <article key={r.id} className="card p-5">
                <Stars value={r.rating} />
                {r.comment && <p className="mt-2 text-sm">“{r.comment}”</p>}
                <p className="mt-2 text-xs text-stone-500">{r.reviewer?.name || "Buyer"}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {listing.related && listing.related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-heading">
          <h2 id="related-heading" className="text-xl font-black">Related products</h2>
          <div className="mt-5 grid auto-rows-fr grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {listing.related.map((l) => (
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

      {/* Mobile sticky buy bar (replaces the bottom navigation on this page) */}
      {!sold && !isOwn && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-teal-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden dark:border-teal-950 dark:bg-[#141C19]/95">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
            <p className="shrink-0 text-lg font-black text-teal-800 dark:text-teal-200">{bdt(listing.price)}</p>
            <button
              className="btn-primary flex-1"
              disabled={buying}
              onClick={() => {
                if (!session) { router.push(`/login?redirect=/listings/${id}`); return; }
                setShowBuy(true);
                requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById("checkout")?.scrollIntoView({ behavior: "smooth", block: "start" })));
              }}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden /> Buy Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ListingDetailPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-stone-500">Loading listing…</div>}>
      <DetailInner />
    </Suspense>
  );
}
