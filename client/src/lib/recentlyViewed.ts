import type { Listing } from "./market";

const KEY = "notunbazar-recently-viewed";
const MAX = 12;

/** Browser-only recently viewed listings, newest first. Snapshots are display-only; the product page always refetches fresh data. */
export function recordRecentlyViewed(listing: Listing) {
  try {
    const snapshot: Listing = {
      id: listing.id,
      title: listing.title,
      description: listing.description,
      images: listing.images || [],
      price: listing.price,
      categoryId: listing.categoryId,
      categoryName: listing.categoryName,
      condition: listing.condition,
      location: listing.location,
      sellerId: listing.sellerId,
      status: listing.status,
      isFeatured: listing.isFeatured,
      views: listing.views,
      createdAt: listing.createdAt,
    };
    const prev = getRecentlyViewed().filter((l) => l.id !== snapshot.id);
    localStorage.setItem(KEY, JSON.stringify([snapshot, ...prev].slice(0, MAX)));
  } catch {
    //Storage unavailable (private mode / quota) — recently viewed is non-critical.
  }
}

export function getRecentlyViewed(): Listing[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((l) => l && typeof l.id === "string" && typeof l.title === "string") : [];
  } catch {
    return [];
  }
}
