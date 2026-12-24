"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { apiFetch, publicFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { ConfirmDialog, EmptyState, ErrorState, TableSkeleton } from "@/components/ui";
import type { Category } from "@/lib/market";

export default function AdminCategoriesPage() {
  const toast = useToast();
  const [cats, setCats] = useState<Category[] | null>(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", description: "", image: "" });
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const d = await apiFetch("/api/categories?all=true");
      setCats(d.items || []);
    } catch (e: any) { setError(e.message || "Could not load categories"); }
  }, []);
  useEffect(() => {
    (async () => { await load(); })();
  }, [load]);

  async function uploadImage(f: File | undefined) {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast("Image must be under 5MB", "error"); return; }
    try {
      const fd = new FormData();
      fd.append("image", f);
      const up: any = await publicFetch("/api/upload/image", { method: "POST", body: fd });
      setForm((prev) => ({ ...prev, image: up.url }));
      toast("Image uploaded");
    } catch (e: any) { toast(e.message || "Upload failed", "error"); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (editing) {
        await apiFetch(`/api/categories/${editing}`, { method: "PATCH", body: form });
        toast("Category updated");
      } else {
        await apiFetch("/api/categories", { method: "POST", body: form });
        toast("Category created");
      }
      setForm({ name: "", description: "", image: "" });
      setEditing(null);
      await load();
    } catch (err: any) { toast(err.message, "error"); }
    finally { setBusy(false); }
  }

  async function toggleActive(c: Category) {
    try {
      await apiFetch(`/api/categories/${c.id}`, { method: "PATCH", body: { isActive: c.isActive === false ? true : false } });
      toast(c.isActive === false ? "Category activated" : "Category deactivated");
      await load();
    } catch (e: any) { toast(e.message, "error"); }
  }

  async function doDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await apiFetch(`/api/categories/${toDelete.id}`, { method: "DELETE" });
      toast("Category deleted");
      setToDelete(null);
      await load();
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusy(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-black">Manage Categories</h1>
      <form onSubmit={submit} className="card mt-5 max-w-2xl space-y-3 p-4 sm:p-5">
        <h2 className="font-bold">{editing ? "Edit category" : "Add category"}</h2>
        <label><span className="label mb-1">Name *</span><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={80} /></label>
        <label><span className="label mb-1">Description</span><input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={300} /></label>
        <div>
          <span className="label mb-1">Image (optional)</span>
          <div className="flex items-center gap-3">
            {form.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.image} alt="" className="h-12 w-16 rounded-lg object-cover" />
            )}
            <button type="button" className="btn-outline" onClick={() => fileRef.current?.click()}>Upload image</button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => uploadImage(e.target.files?.[0])} />
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add category"}</button>
          {editing && <button type="button" className="btn-outline" onClick={() => { setEditing(null); setForm({ name: "", description: "", image: "" }); }}>Cancel edit</button>}
        </div>
      </form>

      <div className="mt-6">
        {error ? <ErrorState message={error} retry={load} />
          : !cats ? <TableSkeleton label="Loading categories…" />
          : cats.length ? (
            <>
            {/* Mobile: one card per category */}
            <div className="space-y-3 md:hidden">
              {cats.map((c) => (
                <article key={c.id} className="card p-4">
                  <div className="flex items-center gap-3">
                    {c.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.image} alt="" className="h-12 w-16 shrink-0 rounded-xl object-cover" />
                    ) : null}
                    <div className="min-w-0">
                      <p className="font-semibold">{c.name}</p>
                      <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{c.description || "—"}</p>
                    </div>
                    <span className="ml-auto shrink-0">{c.isActive === false ? <span className="badge bg-stone-200 text-stone-600 dark:bg-stone-800">Inactive</span> : <span className="badge bg-teal-100 text-teal-800 dark:bg-teal-900">Active</span>}</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button className="btn-outline flex-1 !px-3" onClick={() => { setEditing(c.id); setForm({ name: c.name, description: c.description || "", image: c.image || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                    <button className="btn-outline flex-1 !px-3" onClick={() => toggleActive(c)}>{c.isActive === false ? "Activate" : "Deactivate"}</button>
                    <button className="btn-danger !px-3" onClick={() => setToDelete(c)} aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4" aria-hidden /></button>
                  </div>
                </article>
              ))}
            </div>

            <div className="table-wrap hidden md:block">
              <table className="table min-w-[640px]">
                <thead><tr className="border-b border-teal-100 text-stone-500 dark:border-teal-950"><th className="px-4 py-3 font-medium">Category</th><th className="px-4 py-3 font-medium">Description</th><th className="px-4 py-3 font-medium">Active</th><th className="px-4 py-3 font-medium">Actions</th></tr></thead>
                <tbody>
                  {cats.map((c) => (
                    <tr key={c.id} className="border-b border-teal-50 last:border-0 dark:border-teal-950/60">
                      <td className="px-4 py-3"><span className="flex items-center gap-2 font-semibold">{c.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.image} alt="" className="h-8 w-11 rounded-lg object-cover" />
                      ) : null}{c.name}</span></td>
                      <td className="px-4 py-3 text-stone-500">{c.description || "—"}</td>
                      <td className="px-4 py-3">{c.isActive === false ? <span className="badge bg-stone-200 text-stone-600 dark:bg-stone-800">Inactive</span> : <span className="badge bg-teal-100 text-teal-800 dark:bg-teal-900">Active</span>}</td>
                      <td className="px-4 py-3">
                        <span className="flex gap-1">
                          <button className="btn-outline !px-3" onClick={() => { setEditing(c.id); setForm({ name: c.name, description: c.description || "", image: c.image || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                          <button className="btn-outline !px-3" onClick={() => toggleActive(c)}>{c.isActive === false ? "Activate" : "Deactivate"}</button>
                          <button className="btn-danger !px-3" onClick={() => setToDelete(c)} aria-label={`Delete ${c.name}`}><Trash2 className="h-3.5 w-3.5" /></button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          ) : <EmptyState title="No categories yet" hint="Add the first category above." />}
      </div>

      {toDelete && (
        <ConfirmDialog title="Delete this category?" message={`"${toDelete.name}" will be deleted. Categories with attached listings cannot be deleted.`} confirmLabel="Yes, delete" busy={busy} onCancel={() => setToDelete(null)} onConfirm={doDelete} />
      )}
    </div>
  );
}
