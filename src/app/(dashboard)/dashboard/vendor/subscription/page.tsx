"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Crown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiClientError } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import type { Transaction } from "@/types";

interface PlanInfo {
  plans: Record<string, { id: string; name: string; features: string[]; price?: string | null; amount?: number; currency?: string; billing?: string }>;
  premiumConfigured: boolean;
}
interface MySub { subscriptionPlan: string; subscriptionExpiresAt: string | null; isPremium: boolean; premiumConfigured: boolean }

export default function VendorSubscriptionPage() {
  const [plans, setPlans] = useState<PlanInfo | null>(null);
  const [sub, setSub] = useState<MySub | null>(null);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [p, s, t] = await Promise.all([
        api.get<PlanInfo>("/subscriptions/plans", false),
        api.get<MySub>("/subscriptions/me"),
        api.get<Transaction[]>("/transactions/mine").catch(() => [] as Transaction[]),
      ]);
      setPlans(p); setSub(s); setTxns(t);
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Failed to load subscription.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function upgrade() {
    setBusy(true);
    try {
      const result = await api.post<{ url: string }>("/subscriptions/checkout", {});
      window.location.href = result.url;
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not start checkout.");
      setBusy(false);
    }
  }

  if (!plans || !sub) return <Skeleton className="h-96 w-full rounded-xl" />;
  const premium = sub.isPremium;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Subscription</h1>
        <p className="mt-1 text-muted-foreground">
          Current plan: <Badge variant={premium ? "warning" : "outline"} className="capitalize">{sub.subscriptionPlan}</Badge>
          {premium && sub.subscriptionExpiresAt ? ` · Renews/expires ${formatDate(sub.subscriptionExpiresAt)}` : ""}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className={premium ? "opacity-70" : "border-primary"}>
          <CardHeader><CardTitle>Free</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <ul className="space-y-2 text-sm">
              {plans.plans.free.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 text-green-600" />{f}</li>)}
            </ul>
            <p className="text-sm text-muted-foreground">Your current plan.</p>
          </CardContent>
        </Card>

        <Card className={premium ? "border-amber-500" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Crown className="h-5 w-5 text-amber-500" /> Premium</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="space-y-2 text-sm">
              {plans.plans.premium.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 text-green-600" />{f}</li>)}
            </ul>
            <p className="text-base font-semibold">
              {plans.plans.premium.price ?? "$70 USD"}
              <span className="ml-2 text-sm font-normal text-muted-foreground">{plans.plans.premium.billing ?? "One-time payment"}</span>
            </p>
            {premium ? (
              <p className="text-sm font-medium text-green-700 dark:text-green-400">Premium is active on your account (one-time payment — no recurring billing).</p>
            ) : plans.premiumConfigured ? (
              <Button onClick={() => void upgrade()} disabled={busy} className="w-full">
                {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Crown className="mr-2 h-4 w-4" />}
                {busy ? "Redirecting to Stripe…" : "Upgrade to Premium"}
              </Button>
            ) : (
              <div className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
                Premium checkout is not configured yet (Stripe Price ID missing on the server). Contact PizzaHub support to enable it.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Payment History</CardTitle></CardHeader>
        <CardContent>
          {txns.length === 0 ? (
            <p className="text-sm text-muted-foreground">No subscription payments yet. Transactions are recorded only from verified Stripe webhook events.</p>
          ) : (
            <ul className="divide-y">
              {txns.map((t) => (
                <li key={t._id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                  <span className="font-medium capitalize">{t.plan}</span>
                  <span>{(t.amount / 100).toFixed(2)} {t.currency.toUpperCase()}</span>
                  <Badge variant={t.status === "paid" ? "success" : t.status === "pending" ? "warning" : "destructive"}>{t.status}</Badge>
                  <span className="text-muted-foreground">{formatDate(t.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
