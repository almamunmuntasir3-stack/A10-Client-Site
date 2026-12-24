"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, MapPin, Eye } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useToast } from "./Providers";
import { bdt, conditionLabel, type Listing } from "@/lib/market";

export default function ListingCard({
  listing,
  wishlisted,
  onWishlist,
}: {
  listing: Listing;
  wishlisted?: boolean;
  onWishlist?: (id: string, added: boolean) => void;
}) {
  const { data: session } = useSession();
  const toast = useToast();
  const router = useRouter();
  const img = listing.images?.[0];

  // Controlled when the parent tracks wishlist ids; otherwise local state
  // seeded from the prop and re-synced whenever the parent's value arrives.
  const [localWish, setLocalWish] = useState(!!wishlisted);
  const [prevWishlisted, setPrevWishlisted] = useState(wishlisted);
  if (wishlisted !== prevWishlisted) {
    setPrevWishlisted(wishlisted);
    setLocalWish(!!wishlisted);
  }
  const isWishlisted = wishlisted !== undefined ? !!wishlisted : localWish;

  async function toggleWish() {
    if (!session) {
      toast("Login to save items to your wishlist", "info");
      router.push(`/login?redirect=${encodeURIComponent(`/listings/${listing.id}`)}`);
      return;
    }
    try {
      if (isWishlisted) {
        await apiFetch(`/api/users/me/wishlist/${listing.id}`, { method: "DELETE" });
        toast("Removed from wishlist", "info");
        setLocalWish(false);
        onWishlist?.(listing.id, false);
      } else {
        await apiFetch("/api/users/me/wishlist", { method: "POST", body: { listingId: listing.id } });
        toast("Saved to wishlist");
        setLocalWish(true);
        onWishlist?.(listing.id, true);
      }
    } catch (err: any) {
      toast(err.message || "Could not update wishlist", "error");
    }
  }

  return (
    <article className="card group relative flex h-full flex-col overflow-hidden transition hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-teal-50 dark:bg-teal-950">
        <Link href={`/listings/${listing.id}`} className="block h-full">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={listing.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl font-black text-teal-700 dark:text-teal-300">{listing.title?.[0]?.toUpperCase() || "B"}</div>
          )}
        </Link>
        <span className="badge absolute left-2 top-2 bg-white/90 text-teal-800 shadow-sm">{conditionLabel(listing.condition)}</span>
        <button
          onClick={toggleWish}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={isWishlisted}
          className="absolute right-2 top-2 flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/95 text-teal-800 shadow-sm transition hover:bg-white"
        >
          <Heart className={`h-5 w-5 ${isWishlisted ? "fill-teal-700 text-teal-700" : ""}`} aria-hidden />
        </button>
        {listing.status === "sold" ? (
          <span className="badge absolute bottom-2 left-2 bg-stone-800 text-white">Sold</span>
        ) : listing.isFeatured ? (
          <span className="badge absolute bottom-2 left-2 bg-teal-700 text-white">Featured</span>
        ) : null}
      </div>
      <Link href={`/listings/${listing.id}`} className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="line-clamp-2 min-h-[2.5em] text-[15px] leading-snug font-bold">{listing.title}</h3>
        <p className="mt-1 line-clamp-1 text-sm text-stone-500 sm:line-clamp-2 dark:text-stone-400">{listing.description}</p>
        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-base font-black text-teal-800 sm:text-lg dark:text-teal-200">{bdt(listing.price)}</p>
            <span className="badge ml-auto max-w-full min-w-0 bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-100"><span className="truncate">{listing.categoryName || "Category"}</span></span>
          </div>
          <p className="mt-1.5 flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{listing.location || "—"}</span>
            <span className="ml-auto inline-flex shrink-0 items-center gap-1">
              <Eye className="h-3.5 w-3.5" aria-hidden /> {listing.views || 0}
            </span>
          </p>
          <span className="btn-primary mt-3 w-full text-sm">View Details</span>
        </div>
      </Link>
    </article>
  );
}
