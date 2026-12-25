"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Clock3, CheckCircle2, XCircle, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState } from "@/components/shared/page-states";
import { api, ApiClientError } from "@/lib/api-client";
import { useRealtimeRefresh } from "@/hooks/use-realtime";

interface CustomerStats { totalOrders: number; pendingOrders: number; acceptedOrders: number; rejectedOrders: number; cancelledOrders: number }

export default function CustomerOverviewPage() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(() => {
    api.get<CustomerStats>("/users/stats/customer")
      .then(setStats)
      .catch((e) => setError(e instanceof ApiClientError ? e.message : "Failed to load statistics."));
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);
  useRealtimeRefresh(loadStats);

  if (error) return <ErrorState message={error} />;
  if (!stats) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>;

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Customer Overview</h1>
      <p className="mt-1 text-muted-foreground">Your orders at a glance.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Orders" value={stats.totalOrders} icon={ShoppingBag} />
        <StatCard label="Pending Orders" value={stats.pendingOrders} icon={Clock3} />
        <StatCard label="Accepted Orders" value={stats.acceptedOrders} icon={CheckCircle2} />
        <StatCard label="Rejected Orders" value={stats.rejectedOrders} icon={XCircle} hint={`${stats.cancelledOrders} cancelled`} />
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild><Link href="/browse-menu">Order more pizza</Link></Button>
        <Button variant="outline" asChild><Link href="/dashboard/customer/orders">View my orders</Link></Button>
      </div>
      <p className="hidden"><Ban className="h-0 w-0" /></p>
    </div>
  );
}
