"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import ListingForm from "@/components/ListingForm";
import { ErrorState } from "@/components/ui";
import type { Listing } from "@/lib/market";

export default function EditListingPage() {
  const params = useParams();
  const id = String(params.id);
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(`/api/listings/${id}`)
      .then(setListing)
      .catch((e: any) => setError(e.message || "Could not load listing"));
  }, [id]);

  if (error) return <ErrorState message={error} retry={() => window.location.reload()} />;
  if (!listing) return <div className="p-10 text-center text-stone-500">Loading listing…</div>;

  return (
    <div>
      <h1 className="mb-1 text-2xl font-black">Edit Listing</h1>
      <p className="mb-6 text-sm text-stone-500">
        Editing an approved listing sends it back to <strong>pending</strong> for re-moderation. Current status: <strong className="capitalize">{listing.status}</strong>
      </p>
      <ListingForm initial={listing} />
    </div>
  );
}
