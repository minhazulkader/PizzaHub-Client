"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MenuStatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/page-states";
import { api, ApiClientError } from "@/lib/api-client";
import { useRealtimeRefresh } from "@/hooks/use-realtime";
import { CATEGORIES } from "@/constants";
import { formatPrice } from "@/lib/utils";
import type { MenuItem, MenuStatus } from "@/types";

interface AdminList { items: MenuItem[]; total: number; page: number; limit: number }
const STATUSES: MenuStatus[] = ["pending", "approved", "rejected", "inactive"];

export default function AdminMenuPage() {
  const [data, setData] = useState<AdminList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (search) params.set("search", search);
    if (status !== "all") params.set("status", status);
    if (category !== "all") params.set("category", category);
    try {
      setData(await api.get<AdminList>(`/menu/admin/all?${params.toString()}`));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load menu items.");
    }
  }, [page, search, status, category]);

  useEffect(() => { void load(); }, [load]);
  useRealtimeRefresh(load);

  async function updateItemStatus(item: MenuItem, next: MenuStatus) {
    setBusyId(item._id);
    try {
      await api.patch(`/menu/admin/${item._id}/status`, { status: next });
      toast.success(`“${item.itemName}” marked ${next}.`);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not update this item.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(item: MenuItem) {
    if (!window.confirm(`Permanently delete “${item.itemName}”?`)) return;
    setBusyId(item._id);
    try {
      await api.delete(`/menu/admin/${item._id}`);
      toast.success("Menu item deleted.");
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not delete this item.");
    } finally {
      setBusyId(null);
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Manage Menu Items</h1>
      <p className="mt-1 text-muted-foreground">Review submissions. Only <strong>approved</strong> items appear on the public website.</p>

      <form className="mt-6 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setSearch(searchInput.trim()); setPage(1); }}>
        <div className="min-w-52 flex-1"><Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search items…" aria-label="Search menu items" /></div>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
          <SelectTrigger className="w-40" aria-label="Filter by status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
          <SelectTrigger className="w-52" aria-label="Filter by category"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button type="submit" className="h-11"><Search className="h-4 w-4" /> Search</Button>
      </form>

      {!data ? (
        <div className="mt-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : data.items.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed py-12 text-center text-muted-foreground">No menu items match your filters.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {data.items.map((item) => (
            <div key={item._id} className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm lg:flex-row lg:items-center">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                {item.images?.[0] ? <Image src={item.images[0]} alt={item.itemName} fill sizes="112px" className="object-cover" /> : <div className="flex h-full items-center justify-center text-2xl" aria-hidden>🍕</div>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{item.itemName} <span className="text-primary">· {formatPrice(item.price)}</span></p>
                <p className="text-sm text-muted-foreground">{item.vendorName} · {item.category} · {item.location}</p>
                <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
              </div>
              <MenuStatusBadge status={item.status} />
              <div className="flex flex-wrap gap-2">
                {item.status !== "approved" && <Button size="sm" disabled={busyId === item._id} onClick={() => void updateItemStatus(item, "approved")}>Approve</Button>}
                {item.status !== "rejected" && <Button size="sm" variant="destructive" disabled={busyId === item._id} onClick={() => void updateItemStatus(item, "rejected")}>Reject</Button>}
                {item.status === "approved" && <Button size="sm" variant="outline" disabled={busyId === item._id} onClick={() => void updateItemStatus(item, "inactive")}>Deactivate</Button>}
                {item.status === "inactive" && <Button size="sm" variant="outline" disabled={busyId === item._id} onClick={() => void updateItemStatus(item, "approved")}>Reactivate</Button>}
                <Button size="sm" variant="ghost" asChild><Link href={`/menu/${item._id}`}>View</Link></Button>
                <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" disabled={busyId === item._id} onClick={() => void remove(item)}>Delete</Button>
              </div>
            </div>
          ))}
          <p className="text-sm text-muted-foreground">{data.total} items · Page {data.page}</p>
          {data.total > data.limit && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={page * data.limit >= data.total} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
