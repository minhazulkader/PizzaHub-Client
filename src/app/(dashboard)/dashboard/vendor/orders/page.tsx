"use client";

import { useCallback, useEffect, useState } from "react";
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

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setOrders(await api.get<Order[]>("/orders/vendor"));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load orders.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useRealtimeRefresh(load);

  async function decide(order: Order, decision: "accepted" | "rejected") {
    setBusyId(order._id);
    try {
      await api.patch(`/orders/${order._id}/decision`, { decision });
      toast.success(`Order ${decision}.`);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not update this order.");
    } finally {
      setBusyId(null);
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!orders) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)}</div>;

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Customer Orders</h1>
      <p className="mt-1 text-muted-foreground">Accept or reject pending orders for your items. Each order can be decided once.</p>
      {orders.length === 0 ? (
        <div className="mt-6"><EmptyState title="No orders yet" description="When customers order your pizzas, they will appear here." actionHref="/dashboard/vendor/menu/new" actionLabel="Add a menu item" /></div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <Card key={order._id}>
              <CardContent className="space-y-4 pt-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {order.item?.images?.[0] ? <Image src={order.item.images[0]} alt={order.item.itemName} fill sizes="112px" className="object-cover" /> : <div className="flex h-full items-center justify-center text-2xl" aria-hidden>🍕</div>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{order.item?.itemName ?? "Menu item"}{order.item ? <span className="text-primary"> · {order.quantity ?? 1} × {formatPrice(order.unitPrice ?? order.item.price)} = {formatPrice(order.subtotal ?? (order.unitPrice ?? order.item.price) * (order.quantity ?? 1))}</span> : ""}</p>
                    <p className="text-sm text-muted-foreground">Customer: {order.customer?.name ?? "—"} ({order.customer?.email ?? ""})</p>
                    <p className="text-sm text-muted-foreground">{order.deliveryAddress}</p>
                    {order.message && <p className="mt-1 text-sm">“{order.message}”</p>}
                    <p className="text-xs text-muted-foreground">Ordered {formatDate(order.createdAt)}</p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                {order.status === "pending" && (
                  <div className="flex gap-2">
                    <Button size="sm" disabled={busyId === order._id} onClick={() => void decide(order, "accepted")}>Accept Order</Button>
                    <Button size="sm" variant="destructive" disabled={busyId === order._id} onClick={() => void decide(order, "rejected")}>Reject Order</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
