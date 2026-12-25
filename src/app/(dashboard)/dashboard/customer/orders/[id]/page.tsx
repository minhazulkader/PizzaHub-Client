"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/page-states";
import { api, ApiClientError } from "@/lib/api-client";
import { useRealtimeRefresh } from "@/hooks/use-realtime";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

export default function CustomerOrderDetailsPage({ params }: PageProps<"/dashboard/customer/orders/[id]">) {
  const { id } = use(params);
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      setOrder(await api.get<Order>(`/orders/${id}`));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load this order.");
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);
  useRealtimeRefresh(load);

  async function cancel() {
    setCancelling(true);
    try {
      await api.patch(`/orders/${id}/cancel`, {});
      toast.success("Order cancelled.");
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not cancel this order.");
    } finally {
      setCancelling(false);
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!order) return <Skeleton className="h-96 w-full rounded-xl" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Order Details</h1>
        <OrderStatusBadge status={order.status} />
        <Button variant="ghost" size="sm" className="ml-auto" asChild><Link href="/dashboard/customer/orders">← All orders</Link></Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardContent className="space-y-5 pt-6">
            <div className="flex items-start gap-4">
              <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg bg-muted">
                {order.item?.images?.[0] ? (
                  <Image src={order.item.images[0]} alt={order.item.itemName} fill sizes="128px" className="object-cover" />
                ) : <div className="flex h-full items-center justify-center text-3xl" aria-hidden>🍕</div>}
              </div>
              <div className="min-w-0">
                <p className="text-lg font-semibold">{order.item?.itemName ?? "Menu item"}</p>
                <p className="text-sm text-muted-foreground">{order.item?.category}</p>
                {order.item && <p className="font-bold text-primary">{formatPrice(order.unitPrice ?? order.item.price)} × {order.quantity ?? 1} = {formatPrice(order.subtotal ?? (order.unitPrice ?? order.item.price) * (order.quantity ?? 1))}</p>}
              </div>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Vendor</dt><dd className="font-medium">{order.vendor?.businessName || order.vendor?.name || "—"}</dd></div>
              <div><dt className="text-muted-foreground">Quantity</dt><dd className="font-medium">{order.quantity ?? 1}</dd></div>
              <div><dt className="text-muted-foreground">Unit price</dt><dd className="font-medium">{formatPrice(order.unitPrice ?? order.item?.price ?? 0)}</dd></div>
              <div><dt className="text-muted-foreground">Subtotal</dt><dd className="font-bold">{formatPrice(order.subtotal ?? (order.unitPrice ?? order.item?.price ?? 0) * (order.quantity ?? 1))}</dd></div>
              <div className="sm:col-span-2"><dt className="text-muted-foreground">Delivery address</dt><dd className="font-medium">{order.deliveryAddress}</dd></div>
              <div className="sm:col-span-2"><dt className="text-muted-foreground">Message</dt><dd className="font-medium">{order.message || "—"}</dd></div>
              <div><dt className="text-muted-foreground">Requested</dt><dd className="font-medium">{formatDate(order.createdAt)}</dd></div>
            </dl>
            {order.status === "pending" && (
              <Button variant="destructive" onClick={() => void cancel()} disabled={cancelling}>
                {cancelling ? "Cancelling…" : "Cancel this order"}
              </Button>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Order Status Timeline</CardTitle></CardHeader>
          <CardContent><OrderTimeline order={order} /></CardContent>
        </Card>
      </div>
      <div className="hidden"><Button onClick={() => router.push("/dashboard/customer/orders")}>Orders</Button></div>
    </div>
  );
}
