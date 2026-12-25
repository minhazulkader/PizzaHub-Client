"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { MenuItemForm } from "@/components/dashboard/menu-item-form";
import { MenuStatusBadge } from "@/components/shared/status-badge";
import { EmptyState, ErrorState } from "@/components/shared/page-states";
import { api, ApiClientError } from "@/lib/api-client";
import { useRealtimeRefresh } from "@/hooks/use-realtime";
import { formatPrice } from "@/lib/utils";
import type { MenuItem } from "@/types";

export default function MyMenuItemsPage() {
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<MenuItem | null>(null);

  const load = useCallback(async () => {
    try {
      setItems(await api.get<MenuItem[]>("/menu/mine"));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load your menu items.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useRealtimeRefresh(load);

  async function remove(item: MenuItem) {
    if (!window.confirm(`Delete “${item.itemName}”? This cannot be undone.`)) return;
    setBusyId(item._id);
    try {
      await api.delete(`/menu/${item._id}`);
      toast.success("Menu item deleted.");
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not delete this item.");
    } finally {
      setBusyId(null);
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!items) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">My Menu Items</h1>
          <p className="mt-1 text-muted-foreground">Only approved items appear on the public menu.</p>
        </div>
        <Button className="ml-auto" asChild><Link href="/dashboard/vendor/menu/new">Add Menu Item</Link></Button>
      </div>

      {items.length === 0 ? (
        <div className="mt-6"><EmptyState title="No menu items yet" description="Add your first pizza — it will go to our admin for a quick approval review." actionHref="/dashboard/vendor/menu/new" actionLabel="Add your first item" /></div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <Card key={item._id}>
              <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {item.images?.[0] ? <Image src={item.images[0]} alt={item.itemName} fill sizes="112px" className="object-cover" /> : <div className="flex h-full items-center justify-center text-2xl" aria-hidden>🍕</div>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{item.itemName} <span className="text-primary">· {formatPrice(item.price)}</span></p>
                  <p className="text-sm text-muted-foreground">{item.category} · {item.location}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                </div>
                <MenuStatusBadge status={item.status} />
                <div className="flex flex-wrap gap-2">
                  <Dialog open={editing?._id === item._id} onOpenChange={(open) => setEditing(open ? item : null)}>
                    <DialogTrigger asChild><Button variant="outline" size="sm">Edit</Button></DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Menu Item</DialogTitle>
                        <DialogDescription>Editing an approved item sends it back for admin re-review.</DialogDescription>
                      </DialogHeader>
                      <MenuItemForm initial={item} itemId={item._id} onSaved={() => { setEditing(null); void load(); }} />
                    </DialogContent>
                  </Dialog>
                  <Button variant="outline" size="sm" asChild><Link href={`/menu/${item._id}`}>View Details</Link></Button>
                  <Button variant="destructive" size="sm" disabled={busyId === item._id} onClick={() => void remove(item)}>{busyId === item._id ? "Deleting…" : "Delete"}</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
