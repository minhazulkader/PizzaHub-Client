"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api-client";

interface MySub { subscriptionPlan: string; isPremium: boolean; subscriptionExpiresAt: string | null }

/**
 * Success only means Stripe redirected us back. Premium is shown as active
 * ONLY after the backend (driven by the verified webhook) confirms it.
 */
function SuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [state, setState] = useState<"verifying" | "active" | "waiting">("verifying");
  const [expiresAt, setExpiresAt] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    async function poll() {
      while (!cancelled && attempts < 10) {
        attempts += 1;
        try {
          const sub = await api.get<MySub>("/subscriptions/me");
          if (sub.isPremium) {
            if (!cancelled) { setState("active"); setExpiresAt(sub.subscriptionExpiresAt); }
            return;
          }
        } catch { /* keep polling briefly */ }
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (!cancelled) setState("waiting");
    }
    void poll();
    return () => { cancelled = true; };
  }, [sessionId]);

  return (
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
        ) : (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-amber-500" aria-hidden />
            <h1 className="text-2xl font-extrabold">Payment received — confirming…</h1>
            <p className="text-sm text-muted-foreground">Your webhook confirmation has not landed yet. Refresh your subscription page in a moment; Premium appears only after Stripe verifies.</p>
          </>
        )}
        <div className="flex justify-center gap-3 pt-2">
          <Button asChild><Link href="/dashboard/vendor/subscription">View Subscription</Link></Button>
          <Button variant="outline" asChild><Link href="/dashboard/vendor">Vendor Dashboard</Link></Button>
        </div>
      </CardContent>
    </Card>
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
