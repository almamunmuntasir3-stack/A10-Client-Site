export type Category = {
  id: string;
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
};

/** Local photography per seeded category (public/categories). Admin-uploaded DB images take precedence. */
const CATEGORY_IMAGES: Record<string, string> = {
  books: "/categories/books.jpg",
  electronics: "/categories/electronics.jpg",
  fashion: "/categories/fashion.jpg",
  furniture: "/categories/furniture.jpg",
  vehicles: "/categories/vehicles.jpg",
  "home appliances": "/categories/appliances.jpg",
};

export function categoryImageSrc(c: { name: string; image?: string | null }): string {
  if (c.image && c.image.trim()) return c.image.trim();
  return CATEGORY_IMAGES[c.name.trim().toLowerCase()] || "/hero-home.jpg";
}

export type Listing = {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName?: string;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  sellerId: string;
  seller?: { id: string; name: string; image?: string | null; location?: string } | null;
  sellerRating?: number | null;
  sellerReviewCount?: number;
  status: string;
  isFeatured?: boolean;
  views: number;
  createdAt: string;
};

export type Me = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  profileImage?: string | null;
  role: string;
  phone?: string;
  address?: string;
  sellerStatus?: string | null;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  wishlist?: string[];
  updatedAt?: string | null;
};

export type Order = {
  id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listingTitle?: string;
  listingImage?: string;
  amount: number;
  status: string;
  paymentStatus: string;
  shippingAddress?: { name?: string; phone?: string; address?: string; city?: string; postalCode?: string; notes?: string } | string;
  buyer?: { id: string; name: string; email?: string; phone?: string } | null;
  seller?: { id: string; name: string; email?: string; phone?: string } | null;
  hasReview?: boolean;
  createdAt: string;
};

export type Paged<T> = { items: T[]; page: number; limit: number; total: number; pages: number };

export const CONDITIONS: { value: Listing["condition"]; label: string; hint: string }[] = [
  { value: "new", label: "New", hint: "Brand new, sealed/original" },
  { value: "like-new", label: "Like New", hint: "Barely used, excellent condition" },
  { value: "used", label: "Used", hint: "Pre-owned, working, normal wear" },
  { value: "refurbished", label: "Refurbished", hint: "Professionally restored" },
];

export function conditionLabel(c?: string) {
  return CONDITIONS.find((x) => x.value === c)?.label || c || "";
}

export function bdt(n?: number | null) {
  if (n == null || Number.isNaN(Number(n))) return "—";
  return `৳${Number(n).toLocaleString("en-BD")}`;
}

export function dashboardHome(me: Me | null | undefined): string {
  const role = me?.role === "vendor" ? "seller" : me?.role || "user";
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

function normalizedRole(me: Me | null | undefined): string {
  return me?.role === "vendor" ? "seller" : me?.role || "user";
}

/** Where a signed-in user's own profile lives (admins have their own area). */
export function profileHrefFor(me: Me | null | undefined): string {
  const role = normalizedRole(me);
  if (role === "admin") return "/dashboard/admin/profile";
  if (role === "seller") return "/dashboard/seller/profile";
  return "/dashboard/user/profile";
}

/** The orders list belonging to the user's role. */
export function ordersHrefFor(me: Me | null | undefined): string {
  const role = normalizedRole(me);
  if (role === "admin") return "/dashboard/admin/orders";
  if (role === "seller") return "/dashboard/seller/orders";
  return "/dashboard/user/orders";
}

/** "Sell an item" destination by role; null when the role has no sell flow (admin). */
export function sellHrefFor(me: Me | null | undefined): string | null {
  if (!me) return "/signup?account=sell";
  const role = normalizedRole(me);
  if (role === "admin") return null;
  if (role === "seller") return "/dashboard/seller/listings/create";
  return "/dashboard/user/become-seller";
}

/** Wishlist destination by role; null for admin (no wishlist area). Guests are sent to log in first. */
export function wishlistHrefFor(me: Me | null | undefined): string | null {
  if (!me) return `/login?redirect=${encodeURIComponent("/dashboard/user/wishlist")}`;
  if (normalizedRole(me) === "admin") return null;
  return "/dashboard/user/wishlist";
}
