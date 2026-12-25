"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Pizza, CheckCircle2, Clock3, ShoppingBag, Crown } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState } from "@/components/shared/page-states";
import { api, ApiClientError } from "@/lib/api-client";
import { useRealtimeRefresh } from "@/hooks/use-realtime";

interface VendorStats {
  totalMenuItems: number; activeMenuItems: number; pendingMenuItems: number;
  pendingOrders: number; acceptedOrders: number;
  subscriptionPlan: string; subscriptionExpiresAt: string | null;
}

export default function VendorOverviewPage() {
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(() => {
    api.get<VendorStats>("/menu/stats/vendor")
      .then(setStats)
      .catch((e) => setError(e instanceof ApiClientError ? e.message : "Failed to load statistics."));
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);
  useRealtimeRefresh(loadStats);

  if (error) return <ErrorState message={error} />;
  if (!stats) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>;

  const chartData = [
    { name: "Active items", count: stats.activeMenuItems },
    { name: "Pending review", count: stats.pendingMenuItems },
    { name: "Pending orders", count: stats.pendingOrders },
    { name: "Accepted orders", count: stats.acceptedOrders },
  ];

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Vendor Overview</h1>
      <p className="mt-1 text-muted-foreground">Welcome back — here is your kitchen at a glance.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Menu Items" value={stats.totalMenuItems} icon={Pizza} />
        <StatCard label="Active Menu Items" value={stats.activeMenuItems} icon={CheckCircle2} hint={stats.subscriptionPlan === "premium" ? "Premium: unlimited" : "Free plan limit: 3"} />
        <StatCard label="Pending Orders" value={stats.pendingOrders} icon={Clock3} />
        <StatCard label="Accepted Orders" value={stats.acceptedOrders} icon={ShoppingBag} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader><CardTitle>Activity</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                  <YAxis allowDecimals={false} tick={{ fill: "var(--muted-foreground)" }} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--popover-foreground)" }} itemStyle={{ color: "var(--popover-foreground)" }} labelStyle={{ color: "var(--popover-foreground)" }} />
                  <Bar dataKey="count" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Crown className="h-5 w-5 text-amber-500" /> Subscription</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-lg font-bold capitalize">{stats.subscriptionPlan} plan</p>
            <p className="text-sm text-muted-foreground">
              {stats.subscriptionPlan === "premium"
                ? "You enjoy unlimited menu items, a Premium badge and featured placement."
                : "Free vendors can have up to 3 active (approved) menu items at a time."}
            </p>
            <Button asChild variant={stats.subscriptionPlan === "premium" ? "outline" : "default"} className="w-full">
              <Link href="/dashboard/vendor/subscription">{stats.subscriptionPlan === "premium" ? "Manage subscription" : "Upgrade to Premium"}</Link>
            </Button>
            <Button asChild variant="outline" className="w-full"><Link href="/dashboard/vendor/menu/new">Add menu item</Link></Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
