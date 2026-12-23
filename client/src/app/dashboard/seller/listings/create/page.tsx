import ListingForm from "@/components/ListingForm";

export default function CreateListingPage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-black">Create Listing</h1>
      <p className="mb-6 text-sm text-stone-500">Your listing starts as <strong>pending</strong> and becomes public only after admin approval.</p>
      <ListingForm />
    </div>
  );
}
