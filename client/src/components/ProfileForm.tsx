"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, publicFetch } from "@/lib/api";
import { useMe } from "@/lib/useMe";
import { useToast } from "./Providers";
import type { Me } from "@/lib/market";

export default function ProfileForm({ seller = false }: { seller?: boolean }) {
  const { me, refresh } = useMe();
  if (!me) return <div className="p-8 text-center text-stone-500">Loading your profile…</div>;
  // Keyed by the loaded profile so initial form state comes from props, not an effect.
  return <ProfileFormInner key={`${me.id}-${me.updatedAt || ""}`} me={me} seller={seller} onSaved={refresh} />;
}

function ProfileFormInner({ me, seller, onSaved }: { me: Me; seller: boolean; onSaved: () => Promise<unknown> }) {
  const toast = useToast();
  const router = useRouter();
  const [form, setForm] = useState({
    name: me.name || "",
    phone: me.phone || "",
    address: me.address || "",
    businessName: me.businessName || "",
    businessDescription: me.businessDescription || "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState((me.image || me.profileImage || "") as string);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function pick(f: File | undefined) {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.type)) { toast("Choose a JPG, PNG, WEBP or GIF image", "error"); return; }
    if (f.size > 5 * 1024 * 1024) { toast("Image must be under 5MB", "error"); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const body: any = { ...form };
      if (file) {
        const fd = new FormData();
        fd.append("image", file);
        const up: any = await publicFetch("/api/upload/image", { method: "POST", body: fd });
        body.image = up.url;
      }
      await apiFetch("/api/users/me/profile", { method: "PATCH", body });
      toast("Profile updated");
      await onSaved();
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Could not update profile", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card max-w-2xl space-y-4 p-5 sm:p-6">
      <div className="flex items-center gap-4">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Profile" className="h-20 w-20 rounded-full object-cover" />
        ) : (
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-teal-100 text-2xl font-black text-teal-800">{(form.name || "U")[0]?.toUpperCase()}</span>
        )}
        <div>
          <button type="button" className="btn-outline !px-3 !py-1.5 text-xs" onClick={() => fileRef.current?.click()}>
            {file ? "Change image" : "Upload profile image"}
          </button>
          <p className="mt-1 text-xs text-stone-400">JPG, PNG, WEBP or GIF, max 5MB.</p>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        </div>
      </div>
      <label><span className="label mb-1">Full name</span><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required autoComplete="name" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label mb-1">Phone</span><input type="tel" inputMode="tel" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" /></label>
        <label><span className="label mb-1">Email</span><input className="input bg-stone-50" value={me.email || ""} disabled aria-readonly /></label>
      </div>
      <label><span className="label mb-1">Address</span><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} autoComplete="street-address" /></label>
      {seller && (
        <>
          <label><span className="label mb-1">Business name</span><input className="input" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></label>
          <label><span className="label mb-1">Business description</span><textarea className="input" rows={4} value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} /></label>
        </>
      )}
      <div className="flex flex-wrap gap-2 text-xs text-stone-400">
        <span>Role: <strong className="capitalize text-stone-600 dark:text-stone-200">{me.role}</strong></span>
        {seller && <span>Seller status: <strong className="capitalize text-stone-600 dark:text-stone-200">{me.sellerStatus || "approved"}</strong></span>}
      </div>
      <button className="btn-primary !py-2.5" disabled={busy}>{busy ? "Saving…" : "Save Changes"}</button>
    </form>
  );
}
