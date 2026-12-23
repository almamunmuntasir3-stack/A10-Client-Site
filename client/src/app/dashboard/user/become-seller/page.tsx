"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, publicFetch } from "@/lib/api";
import { useMe } from "@/lib/useMe";
import { useToast } from "@/components/Providers";
import { ErrorState, StatusBadge } from "@/components/ui";

export default function BecomeSellerPage() {
  const router = useRouter();
  const toast = useToast();
  const { me, refresh } = useMe();
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ businessName: "", businessDescription: "" });
  const [docUrl, setDocUrl] = useState("");
  const [docName, setDocName] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    try {
      setApp(await apiFetch("/api/users/me/seller-application"));
    } catch (e: any) { setError(e.message || "Could not load application"); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    (async () => { await load(); })();
  }, []);

  useEffect(() => {
    // One-time prefill from the loaded profile (not a fetch cascade).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- prefill once when the profile arrives
    if (me?.businessName && !form.businessName) setForm((f) => ({ ...f, businessName: me.businessName || "", businessDescription: me.businessDescription || "" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me]);

  async function pickDoc(f: File | undefined) {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.type)) { toast("NID/document must be a JPG, PNG, WEBP or GIF image", "error"); return; }
    if (f.size > 5 * 1024 * 1024) { toast("Document must be under 5MB", "error"); return; }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("image", f);
      const up: any = await publicFetch("/api/upload/image", { method: "POST", body: fd });
      setDocUrl(up.url);
      setDocName(f.name);
      toast("Document uploaded");
    } catch (e: any) { toast(e.message || "Upload failed", "error"); }
    finally { setBusy(false); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch("/api/users/me/become-seller", { method: "POST", body: { ...form, nidOrDocument: docUrl } });
      toast("Seller application submitted for admin review");
      await refresh();
      await load();
    } catch (err: any) { toast(err.message, "error"); }
    finally { setBusy(false); }
  }

  if (loading) return <div className="p-10 text-center text-stone-500">Loading…</div>;
  if (error) return <ErrorState message={error} retry={load} />;

  const approved = me?.role === "seller" && (me.sellerStatus === "approved" || !me.sellerStatus);
  if (approved) {
    return (
      <div className="card max-w-2xl p-6">
        <h1 className="text-2xl font-black">You&apos;re an approved seller</h1>
        <p className="mt-2 text-sm text-stone-500">Head to your seller dashboard to create and manage listings.</p>
        <button className="btn-primary mt-4 !py-2.5" onClick={() => router.push("/dashboard/seller")}>Go to Seller Dashboard</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-black">Become a Seller</h1>
      <p className="mt-1 text-sm text-stone-500">Tell us about your business. An admin reviews every application before seller access is granted.</p>

      {app && (
        <div className="card mt-5 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-bold">Your latest application</h2>
            <StatusBadge status={app.status} />
          </div>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex gap-2"><dt className="w-36 text-stone-500">Business</dt><dd className="font-semibold">{app.businessName}</dd></div>
            {app.businessDescription && <div className="flex gap-2"><dt className="w-36 text-stone-500">Description</dt><dd>{app.businessDescription}</dd></div>}
            {app.nidOrDocument && <div className="flex gap-2"><dt className="w-36 text-stone-500">Document</dt><dd><a className="text-teal-700 underline dark:text-teal-300" href={app.nidOrDocument} target="_blank" rel="noreferrer">View uploaded document</a></dd></div>}
            {app.reviewedAt && <div className="flex gap-2"><dt className="w-36 text-stone-500">Reviewed</dt><dd>{new Date(app.reviewedAt).toLocaleDateString()}</dd></div>}
          </dl>
          {app.status === "pending" && <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">Your application is pending — you&apos;ll get seller access as soon as an admin approves it. You can keep buying meanwhile.</p>}
          {app.status === "rejected" && <p className="mt-3 text-sm text-red-600">Your previous application was rejected. You may submit a new one below with corrected details.</p>}
        </div>
      )}

      {(!app || app.status === "rejected") && (
        <form onSubmit={submit} className="card mt-5 space-y-4 p-6">
          <label><span className="label mb-1">Business name *</span><input className="input" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} required maxLength={150} placeholder="e.g. Rahim's Gadgets" /></label>
          <label><span className="label mb-1">Business description</span><textarea className="input" rows={4} value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} maxLength={1500} placeholder="What do you plan to sell? Condition, sourcing, delivery areas…" /></label>
          <div>
            <span className="label mb-1">NID or supporting document</span>
            <button type="button" className="btn-outline !py-2 text-xs" onClick={() => fileRef.current?.click()} disabled={busy}>
              {docName ? `Uploaded: ${docName} (change)` : "Upload NID / document image"}
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => pickDoc(e.target.files?.[0])} />
            <p className="mt-1 text-xs text-stone-400">Image only (JPG/PNG/WEBP/GIF, max 5MB). Reviewed only by admins.</p>
          </div>
          <button className="btn-primary !py-2.5" disabled={busy}>{busy ? "Working…" : "Submit Application"}</button>
        </form>
      )}
    </div>
  );
}
