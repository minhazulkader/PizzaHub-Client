"use client";

import { useCallback, useEffect, useState } from "react";
import { Users, Store, UserRound, Pizza, Clock3, CreditCard, ShoppingBag } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState } from "@/components/shared/page-states";
import { api, ApiClientError } from "@/lib/api-client";
import { useRealtimeRefresh } from "@/hooks/use-realtime";

interface AdminStats {
  totalUsers: number; totalVendors: number; totalCustomers: number; totalAdmins: number;
  totalMenuItems: number; pendingMenuItems: number; totalTransactions: number; totalOrders: number;
}

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(() => {
    api.get<AdminStats>("/users/admin/stats")
      .then(setStats)
      .catch((e) => setError(e instanceof ApiClientError ? e.message : "Failed to load statistics."));
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);
  useRealtimeRefresh(loadStats);

  if (error) return <ErrorState message={error} />;
  if (!stats) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>;

  const barData = [
    { name: "Users", count: stats.totalUsers },
    { name: "Menu items", count: stats.totalMenuItems },
    { name: "Pending items", count: stats.pendingMenuItems },
    { name: "Orders", count: stats.totalOrders },
    { name: "Transactions", count: stats.totalTransactions },
  ];
  const pieData = [
    { name: "Customers", value: stats.totalCustomers },
    { name: "Vendors", value: stats.totalVendors },
    { name: "Admins", value: stats.totalAdmins },
  ].filter((d) => d.value > 0);

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Admin Overview</h1>
      <p className="mt-1 text-muted-foreground">Live platform totals from the database.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard label="Vendors" value={stats.totalVendors} icon={Store} />
        <StatCard label="Customers" value={stats.totalCustomers} icon={UserRound} />
        <StatCard label="Menu Items" value={stats.totalMenuItems} icon={Pizza} hint={`${stats.pendingMenuItems} pending review`} />
        <StatCard label="Pending Menu Items" value={stats.pendingMenuItems} icon={Clock3} />
        <StatCard label="Total Orders" value={stats.totalOrders} icon={ShoppingBag} />
        <StatCard label="Transactions" value={stats.totalTransactions} icon={CreditCard} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader><CardTitle>Platform Activity</CardTitle></CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                  <YAxis allowDecimals={false} tick={{ fill: "var(--muted-foreground)" }} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--popover-foreground)" }} itemStyle={{ color: "var(--popover-foreground)" }} labelStyle={{ color: "var(--popover-foreground)" }} />
                  <Bar dataKey="count" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>User Mix</CardTitle></CardHeader>
          <CardContent>
            {pieData.length ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} label>
                      {pieData.map((entry, i) => <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--popover-foreground)" }} itemStyle={{ color: "var(--popover-foreground)" }} labelStyle={{ color: "var(--popover-foreground)" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="py-16 text-center text-sm text-muted-foreground">No users yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
