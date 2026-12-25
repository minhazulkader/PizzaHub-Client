"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { EmptyState, ErrorState } from "@/components/shared/page-states";
import { api, ApiClientError } from "@/lib/api-client";
import { useRealtimeRefresh } from "@/hooks/use-realtime";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setOrders(await api.get<Order[]>("/orders/mine"));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load your orders.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useRealtimeRefresh(load);

  async function cancel(order: Order) {
    setBusyId(order._id);
    try {
      await api.patch(`/orders/${order._id}/cancel`, {});
      toast.success("Order cancelled.");
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not cancel this order.");
    } finally {
      setBusyId(null);
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!orders) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)}</div>;

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">My Orders</h1>
      <p className="mt-1 text-muted-foreground">Track, inspect and (while still pending) cancel your orders.</p>
      {orders.length === 0 ? (
        <div className="mt-6"><EmptyState title="No orders yet" description="When you order a pizza it will appear here with its live status." actionHref="/browse-menu" actionLabel="Browse the menu" /></div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <Card key={order._id}>
              <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {order.item?.images?.[0] ? (
                    <Image src={order.item.images[0]} alt={order.item.itemName} fill sizes="96px" className="object-cover" />
                  ) : <div className="flex h-full items-center justify-center text-2xl" aria-hidden>🍕</div>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{order.item?.itemName ?? "Menu item"}{order.item ? ` · ${order.quantity ?? 1} × ${formatPrice(order.unitPrice ?? order.item.price)} = ${formatPrice(order.subtotal ?? (order.unitPrice ?? order.item.price) * (order.quantity ?? 1))}` : ""}</p>
                  <p className="text-sm text-muted-foreground">{order.vendor?.businessName || order.vendor?.name || "Vendor"} · Ordered {formatDate(order.createdAt)}</p>
                  <p className="truncate text-sm text-muted-foreground">{order.deliveryAddress}</p>
                  <p className="text-xs text-muted-foreground">Requested {formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <Button variant="outline" size="sm" asChild><Link href={`/dashboard/customer/orders/${order._id}`}>Details</Link></Button>
                  {order.status === "pending" && (
                    <Button variant="destructive" size="sm" disabled={busyId === order._id} onClick={() => void cancel(order)}>
                      {busyId === order._id ? "Cancelling…" : "Cancel"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
