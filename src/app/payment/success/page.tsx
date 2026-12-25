"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api-client";
import { Reveal } from "@/components/shared/reveal";
import type { Transaction } from "@/types";

interface MySub { subscriptionPlan: string; isPremium: boolean; subscriptionExpiresAt: string | null }

/**
 * Success only means Stripe redirected us back. Premium is shown as active
 * ONLY after the backend (driven by the verified webhook) confirms it.
 */
function SuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [state, setState] = useState<"verifying" | "active" | "waiting" | "failed">("verifying");
  const [expiresAt, setExpiresAt] = useState<string | null>(null);

  // Keep verifying against backend status for as long as this page stays
  // open (webhooks can be delayed), with backed-off intervals; timers and
  // in-flight checks are cleaned up on unmount. Premium is shown only when
  // the backend confirms it — never from the success URL alone.
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;
    async function poll() {
      if (cancelled) return;
      attempts += 1;
      try {
        const [sub, txns] = await Promise.all([
          api.get<MySub>("/subscriptions/me"),
          sessionId
            ? api.get<Transaction[]>("/transactions/mine").catch(() => [] as Transaction[])
            : Promise.resolve([] as Transaction[]),
        ]);
        if (cancelled) return;
        const txn = sessionId ? txns.find((t) => t.stripeSessionId === sessionId) : undefined;
        if (sub.isPremium || txn?.status === "paid") {
          setExpiresAt(sub.subscriptionExpiresAt);
          setState("active");
          return;
        }
        if (txn?.status === "expired") {
          setState("failed");
          return;
        }
      } catch { /* transient API errors: keep polling while page is open */ }
      if (cancelled) return;
      if (attempts >= 8) setState((s) => (s === "verifying" ? "waiting" : s));
      const delay = attempts < 8 ? 2000 : attempts < 20 ? 5000 : 10000;
      timer = setTimeout(() => void poll(), delay);
    }
    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId]);

  return (
    <Reveal>
    <Card className="mx-auto max-w-lg">
      <CardContent className="space-y-4 pt-8 text-center">
        {state === "verifying" ? (
          <>
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" aria-hidden />
            <h1 className="text-2xl font-extrabold">Verifying your payment…</h1>
            <p className="text-sm text-muted-foreground">Stripe is sending a signed confirmation to our server. This page never activates Premium on its own — we check the backend subscription status.</p>
          </>
        ) : state === "active" ? (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" aria-hidden />
            <h1 className="text-2xl font-extrabold">Premium activated!</h1>
            <p className="text-sm text-muted-foreground">
              Your vendor account is now Premium — unlimited menu items, Premium badge and featured placement.
              {expiresAt ? ` Valid until ${new Date(expiresAt).toLocaleDateString()}.` : ""}
            </p>
          </>
        ) : state === "failed" ? (
          <>
            <XCircle className="mx-auto h-12 w-12 text-destructive" aria-hidden />
            <h1 className="text-2xl font-extrabold">Payment session expired</h1>
            <p className="text-sm text-muted-foreground">This checkout session expired before payment completed, so Premium was not activated and no charge was made for this session. Please start again from the subscription page.</p>
          </>
        ) : (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-amber-500" aria-hidden />
            <h1 className="text-2xl font-extrabold">Payment received — confirming…</h1>
            <p className="text-sm text-muted-foreground">Your webhook confirmation has not landed yet. This page keeps checking automatically — Premium appears here as soon as Stripe verifies your payment.</p>
          </>
        )}
        <div className="flex justify-center gap-3 pt-2">
          <Button asChild><Link href="/dashboard/vendor/subscription">View Subscription</Link></Button>
          <Button variant="outline" asChild><Link href="/dashboard/vendor">Vendor Dashboard</Link></Button>
        </div>
      </CardContent>
    </Card>
    </Reveal>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="py-16 text-center text-muted-foreground">Loading…</div>}>
        <SuccessInner />
      </Suspense>
    </div>
  );
}
