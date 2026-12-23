"use client";
import Link from "next/link";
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

  async function toggleWish() {
    if (!session) {
      toast("Login to save items to your wishlist", "info");
      router.push(`/login?redirect=${encodeURIComponent(`/listings/${listing.id}`)}`);
      return;
    }
    try {
      if (wishlisted) {
        await apiFetch(`/api/users/me/wishlist/${listing.id}`, { method: "DELETE" });
        toast("Removed from wishlist", "info");
        onWishlist?.(listing.id, false);
      } else {
        await apiFetch("/api/users/me/wishlist", { method: "POST", body: { listingId: listing.id } });
        toast("Saved to wishlist");
        onWishlist?.(listing.id, true);
      }
    } catch (err: any) {
      toast(err.message || "Could not update wishlist", "error");
    }
  }

  return (
    <article className="card group relative overflow-hidden transition hover:shadow-md">
      <div className="relative h-48 overflow-hidden bg-teal-50 dark:bg-teal-950">
        <Link href={`/listings/${listing.id}`} className="block h-full">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={listing.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl font-black text-teal-700 dark:text-teal-300">{listing.title?.[0]?.toUpperCase() || "B"}</div>
          )}
        </Link>
        <span className="badge absolute left-3 top-3 bg-white/90 text-teal-800 shadow-sm">{conditionLabel(listing.condition)}</span>
        <button
          onClick={toggleWish}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={!!wishlisted}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-teal-800 shadow-sm transition hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-teal-700 text-teal-700" : ""}`} />
        </button>
        {listing.status === "sold" ? (
          <span className="badge absolute bottom-3 left-3 bg-stone-800 text-white">Sold</span>
        ) : listing.isFeatured ? (
          <span className="badge absolute bottom-3 left-3 bg-teal-700 text-white">Featured</span>
        ) : null}
      </div>
      <Link href={`/listings/${listing.id}`} className="block p-4">
        <h3 className="line-clamp-1 font-bold">{listing.title}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-stone-500">{listing.description}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-lg font-black text-teal-800 dark:text-teal-200">{bdt(listing.price)}</p>
          <span className="badge bg-teal-50 text-teal-700 dark:bg-teal-950">{listing.categoryName || "Category"}</span>
        </div>
        <p className="mt-2 flex items-center gap-1 text-xs text-stone-500">
          <MapPin className="h-3.5 w-3.5" aria-hidden /> {listing.location || "—"}
          <span className="ml-auto inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" aria-hidden /> {listing.views || 0}
          </span>
        </p>
        <span className="btn-primary mt-4 w-full !py-2 text-sm">View Details</span>
      </Link>
    </article>
  );
}
