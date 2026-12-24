"use client";
import { useCallback, useEffect, useId, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";
import { ConfirmDialog, EmptyState, ErrorState, Modal, Pagination, StatusBadge, TableSkeleton, fmtDate } from "@/components/ui";
import type { Paged } from "@/lib/market";

type AnyUser = any;

export default function AdminUsersPage() {
  const toast = useToast();
  const [data, setData] = useState<Paged<AnyUser> | null>(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState<any>(null);
  const [pending, setPending] = useState<{ user: AnyUser; action: "ban" | "unban" | "promote" | "demote" } | null>(null);
  const [busy, setBusy] = useState(false);
  const detailTitleId = useId();

  const load = useCallback(async (p = page) => {
    const params = new URLSearchParams({ page: String(p), limit: "15" });
    if (search.trim()) params.set("search", search.trim());
    if (role) params.set("role", role);
    try { setData(await apiFetch(`/api/users/admin/all?${params}`)); }
    catch (e: any) { setError(e.message || "Could not load users"); }
  }, [page, search, role]);

  useEffect(() => {
    (async () => {
      await load(1);
      setPage(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, role]);

  async function runPending() {
    if (!pending) return;
    setBusy(true);
    try {
      const { user, action } = pending;
      if (action === "ban" || action === "unban") {
        await apiFetch(`/api/users/admin/${user.id}/ban`, { method: "PATCH", body: { isBanned: action === "ban" } });
        toast(action === "ban" ? "User banned" : "User unbanned");
      } else {
        await apiFetch(`/api/users/admin/${user.id}/role`, { method: "PATCH", body: { role: action === "promote" ? "seller" : "user" } });
        toast(action === "promote" ? "Promoted to approved seller" : "Changed to buyer");
      }
      setPending(null);
      await load(page);
    } catch (e: any) { toast(e.message, "error"); }
    finally { setBusy(false); }
  }

  async function view(u: AnyUser) {
    try { setDetail(await apiFetch(`/api/users/admin/${u.id}`)); }
    catch (e: any) { toast(e.message, "error"); }
  }

  return (
    <div>
      <h1 className="text-2xl font-black">Manage Users</h1>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="min-w-0 flex-1 basis-full sm:basis-auto sm:min-w-52"><span className="sr-only">Search users</span><input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…" /></label>
        <label className="w-full sm:w-auto"><span className="sr-only">Role</span>
          <select className="input sm:!w-auto" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">All roles</option><option value="user">Buyers</option><option value="seller">Sellers</option><option value="admin">Admins</option>
          </select>
        </label>
      </div>

      <div className="mt-5">
        {error ? <ErrorState message={error} retry={() => load(page)} />
          : !data ? <TableSkeleton label="Loading users…" />
          : data.items.length ? (
            <>
              {/* Mobile: one card per user */}
              <div className="space-y-3 md:hidden">
                {data.items.map((u) => (
                  <article key={u.id} className="card p-4">
                    <div className="flex items-center gap-3">
                      {u.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={u.image} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-800">{(u.name || "U")[0]?.toUpperCase()}</span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{u.name}</p>
                        <p className="truncate text-xs text-stone-500 dark:text-stone-400">{u.email}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="badge bg-teal-50 capitalize text-teal-700 dark:bg-teal-950">{u.role}</span>
                      {u.role === "seller" && <StatusBadge status={u.sellerStatus || "approved"} />}
                      {u.isBanned ? <span className="badge bg-red-600 text-white">Banned</span> : u.role === "admin" ? <span className="badge bg-stone-700 text-white">Admin</span> : <span className="badge bg-teal-50 text-teal-700 dark:bg-teal-950">Active</span>}
                      <span className="text-xs text-stone-500 dark:text-stone-400">Joined {fmtDate(u.createdAt)}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button className="btn-outline flex-1" onClick={() => view(u)}>Details</button>
                      {u.role !== "admin" && (u.isBanned
                        ? <button className="btn-outline flex-1" onClick={() => setPending({ user: u, action: "unban" })}>Unban</button>
                        : <button className="btn-danger flex-1" onClick={() => setPending({ user: u, action: "ban" })}>Ban</button>)}
                      {u.role === "user" && <button className="btn-outline flex-1" onClick={() => setPending({ user: u, action: "promote" })}>Promote to seller</button>}
                      {u.role === "seller" && <button className="btn-outline flex-1" onClick={() => setPending({ user: u, action: "demote" })}>Make buyer</button>}
                    </div>
                  </article>
                ))}
              </div>

              <div className="table-wrap hidden md:block">
                <table className="table min-w-[760px]">
                  <thead><tr className="border-b border-teal-100 text-stone-500 dark:border-teal-950"><th className="px-4 py-3 font-medium">User</th><th className="px-4 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">Seller status</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Joined</th><th className="px-4 py-3 font-medium">Actions</th></tr></thead>
                  <tbody>
                    {data.items.map((u) => (
                      <tr key={u.id} className="border-b border-teal-50 last:border-0 dark:border-teal-950/60">
                        <td className="px-4 py-3"><span className="flex items-center gap-2">{u.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={u.image} alt="" className="h-8 w-8 rounded-full object-cover" />
                        ) : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-800">{(u.name || "U")[0]?.toUpperCase()}</span>}<span><span className="block font-semibold">{u.name}</span><span className="text-xs text-stone-400">{u.email}</span></span></span></td>
                        <td className="px-4 py-3 capitalize">{u.role}</td>
                        <td className="px-4 py-3">{u.role === "seller" ? <StatusBadge status={u.sellerStatus || "approved"} /> : "—"}</td>
                        <td className="px-4 py-3">{u.isBanned ? <span className="badge bg-red-600 text-white">Banned</span> : u.role === "admin" ? <span className="badge bg-stone-700 text-white">Admin</span> : <span className="badge bg-teal-50 text-teal-700 dark:bg-teal-950">Active</span>}</td>
                        <td className="px-4 py-3 text-stone-500">{fmtDate(u.createdAt)}</td>
                        <td className="px-4 py-3">
                          <span className="flex flex-wrap gap-1">
                            <button className="btn-outline !px-3" onClick={() => view(u)}>Details</button>
                            {u.role !== "admin" && (u.isBanned
                              ? <button className="btn-outline !px-3" onClick={() => setPending({ user: u, action: "unban" })}>Unban</button>
                              : <button className="btn-danger !px-3" onClick={() => setPending({ user: u, action: "ban" })}>Ban</button>)}
                            {u.role === "user" && <button className="btn-outline !px-3" onClick={() => setPending({ user: u, action: "promote" })}>Promote to seller</button>}
                            {u.role === "seller" && <button className="btn-outline !px-3" onClick={() => setPending({ user: u, action: "demote" })}>Make buyer</button>}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={(p) => { setPage(p); load(p); }} />
            </>
          ) : <EmptyState title="No users found" hint="Try a different search or role filter." />}
      </div>

      {detail && (
        <Modal onClose={() => setDetail(null)} labelledBy={detailTitleId}>
          <h2 id={detailTitleId} className="text-lg font-bold">{detail.name}</h2>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500 sm:w-28">Email</dt><dd className="min-w-0 break-words">{detail.email}</dd></div>
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500 sm:w-28">Role</dt><dd className="capitalize">{detail.role}{detail.role === "seller" ? ` (${detail.sellerStatus || "approved"})` : ""}</dd></div>
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500 sm:w-28">Phone</dt><dd>{detail.phone || "—"}</dd></div>
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500 sm:w-28">Address</dt><dd className="min-w-0 break-words">{detail.address || "—"}</dd></div>
            {detail.businessName && <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500 sm:w-28">Business</dt><dd className="min-w-0 break-words">{detail.businessName}</dd></div>}
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500 sm:w-28">Listings / Orders</dt><dd>{detail.stats?.listings ?? 0} / {detail.stats?.orders ?? 0}</dd></div>
            <div className="flex gap-2"><dt className="w-24 shrink-0 text-stone-500 sm:w-28">Wishlist</dt><dd>{detail.wishlist?.length ?? 0} items</dd></div>
          </dl>
          <button className="btn-outline mt-5" onClick={() => setDetail(null)}>Close</button>
        </Modal>
      )}

      {pending && (
        <ConfirmDialog
          title={pending.action === "ban" ? "Ban this user?" : pending.action === "unban" ? "Unban this user?" : pending.action === "promote" ? "Promote to seller?" : "Change to buyer?"}
          message={
            pending.action === "ban"
              ? `${pending.user.name} will be blocked from buying, selling, paying and reviewing.`
              : pending.action === "unban"
                ? `${pending.user.name} will regain full access.`
                : pending.action === "promote"
                  ? `${pending.user.name} becomes an approved seller immediately.`
                  : `${pending.user.name} loses seller access and becomes a normal buyer account.`
          }
          confirmLabel="Yes, continue"
          busy={busy}
          onCancel={() => setPending(null)}
          onConfirm={runPending}
        />
      )}
    </div>
  );
}
