"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorState } from "@/components/shared/page-states";
import { api, ApiClientError } from "@/lib/api-client";
import { useRealtimeRefresh } from "@/hooks/use-realtime";
import { formatDate } from "@/lib/utils";
import type { Transaction } from "@/types";

function statusVariant(s: string): "success" | "warning" | "destructive" | "secondary" {
  if (s === "paid") return "success";
  if (s === "pending") return "warning";
  if (s === "failed") return "destructive";
  return "secondary";
}

export default function AdminTransactionsPage() {
  const [txns, setTxns] = useState<Transaction[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setTxns(await api.get<Transaction[]>("/transactions"));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load transactions.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useRealtimeRefresh(load);

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Transactions</h1>
      <p className="mt-1 text-muted-foreground">Read-only. Payment status comes exclusively from verified Stripe webhook events.</p>
      {!txns ? (
        <Skeleton className="mt-6 h-72 w-full rounded-xl" />
      ) : txns.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed py-12 text-center text-muted-foreground">No transactions yet. Vendor Premium payments will appear here.</p>
      ) : (
        <div className="mt-6 rounded-xl border">
          <Table className="min-w-[680px]">
            <TableHeader>
              <TableRow>
                <TableHead>Vendor</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Stripe Session</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {txns.map((t) => (
                <TableRow key={t._id}>
                  <TableCell>
                    <span className="font-medium">{t.vendor?.businessName || t.vendor?.name || "Vendor"}</span>
                    <span className="block text-xs text-muted-foreground">{t.vendor?.email}</span>
                  </TableCell>
                  <TableCell className="capitalize">{t.plan}</TableCell>
                  <TableCell>{(t.amount / 100).toFixed(2)} {t.currency.toUpperCase()}</TableCell>
                  <TableCell><Badge variant={statusVariant(t.status)} className="capitalize">{t.status}</Badge></TableCell>
                  <TableCell>{formatDate(t.createdAt)}</TableCell>
                  <TableCell className="max-w-36 truncate text-xs text-muted-foreground" title={t.stripeSessionId ?? ""}>{t.stripeSessionId ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
