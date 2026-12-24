"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { apiFetch, publicFetch } from "@/lib/api";
import { useToast } from "./Providers";
import { CONDITIONS, type Category, type Listing } from "@/lib/market";

type Props = { initial?: Listing; onDone?: () => void };

export default function ListingForm({ initial, onDone }: Props) {
  const router = useRouter();
  const toast = useToast();
  const editing = !!initial;
  const [cats, setCats] = useState<Category[]>([]);
  const [form, setForm] = useState({
    title: initial?.title || "",
    description: initial?.description || "",
    categoryId: initial?.categoryId || "",
    condition: initial?.condition || "used",
    price: initial ? String(initial.price) : "",
    location: initial?.location || "",
  });
  const [images, setImages] = useState<string[]>(initial?.images || []);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    publicFetch("/api/categories")
      .then((d: any) => setCats(d.items || []))
      .catch(() => toast("Could not load categories", "error"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function uploadNew(): Promise<string[]> {
    const urls: string[] = [];
    for (const f of newFiles) {
      const fd = new FormData();
      fd.append("image", f);
      const up: any = await publicFetch("/api/upload/image", { method: "POST", body: fd });
      urls.push(up.url);
    }
    return urls;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.location.trim()) { toast("Title, description and location are required", "error"); return; }
    if (!form.categoryId) { toast("Please choose a category", "error"); return; }
    if (!Number(form.price) || Number(form.price) <= 0) { toast("Enter a valid price greater than 0", "error"); return; }
    setBusy(true);
    try {
      const uploaded = await uploadNew();
      const body = { ...form, price: Number(form.price), images: [...images, ...uploaded] };
      if (editing) {
        await apiFetch(`/api/listings/${initial!.id}`, { method: "PUT", body });
        toast("Listing updated. If it was approved, it returns to pending for re-moderation.");
      } else {
        await apiFetch("/api/listings", { method: "POST", body });
        toast("Listing created and submitted for admin approval");
      }
      onDone?.();
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Could not save listing", "error");
    } finally {
      setBusy(false);
    }
  }

  function pickFiles(list: FileList | null) {
    if (!list) return;
    const files = Array.from(list);
    for (const f of files) {
      if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.type)) { toast("Only JPG, PNG, WEBP or GIF images", "error"); return; }
      if (f.size > 5 * 1024 * 1024) { toast("Each image must be under 5MB", "error"); return; }
    }
    if (images.length + newFiles.length + files.length > 8) { toast("Maximum 8 images per listing", "error"); return; }
    setNewFiles((prev) => [...prev, ...files]);
  }

  return (
    <form onSubmit={submit} className="card max-w-3xl space-y-4 p-5 sm:p-6">
      <label><span className="label mb-1">Title *</span><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={150} placeholder="e.g. iPhone 12 — 128GB, battery 89%" /></label>
      <label><span className="label mb-1">Description *</span><textarea className="input" rows={6} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required placeholder="Describe the item's condition, accessories, reason for selling…" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label mb-1">Category *</span>
          <select className="input" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
            <option value="">Choose category</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label><span className="label mb-1">Condition *</span>
          <select className="input" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value as Listing["condition"] })}>
            {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label} — {c.hint}</option>)}
          </select>
        </label>
        <label><span className="label mb-1">Price (BDT) *</span><input className="input" type="number" inputMode="numeric" min="1" step="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></label>
        <label><span className="label mb-1">Location *</span><input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required placeholder="e.g. Mirpur, Dhaka" /></label>
      </div>

      <div>
        <span className="label mb-1">Images (up to 8)</span>
        <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {images.map((src, i) => (
            <span key={src + i} className="relative block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
              <button type="button" onClick={() => setImages(images.filter((_, x) => x !== i))} aria-label="Remove image" className="absolute right-1 top-1 flex min-h-11 min-w-11 items-center justify-center rounded-full bg-red-600/95 text-white shadow-sm"><X className="h-4 w-4" aria-hidden /></button>
            </span>
          ))}
          {newFiles.map((f, i) => (
            <span key={f.name + i} className="relative block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={URL.createObjectURL(f)} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
              <button type="button" onClick={() => setNewFiles(newFiles.filter((_, x) => x !== i))} aria-label="Remove image" className="absolute right-1 top-1 flex min-h-11 min-w-11 items-center justify-center rounded-full bg-red-600/95 text-white shadow-sm"><X className="h-4 w-4" aria-hidden /></button>
            </span>
          ))}
        </div>
        <button type="button" className="btn-outline" onClick={() => fileRef.current?.click()}>Add images</button>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple className="hidden" onChange={(e) => pickFiles(e.target.files)} />
        <p className="mt-1 text-xs text-stone-400">Uploaded to the marketplace image host when you save. First image is the cover photo.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn-primary !py-2.5" disabled={busy}>{busy ? "Saving…" : editing ? "Save Changes" : "Submit for Approval"}</button>
        <Link href="/dashboard/seller/listings" className="btn-outline !py-2.5">Cancel</Link>
      </div>
      {!editing && <p className="text-xs text-stone-400">New listings start as <strong>pending</strong> and only become visible after an admin approves them.</p>}
    </form>
  );
}
