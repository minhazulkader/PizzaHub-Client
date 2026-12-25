"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { signIn, authClient } from "@/lib/auth-client";
import { resolvePostLoginRedirect } from "@/lib/post-login";
import { AuthShell, GoogleButton, FieldError } from "@/components/auth/auth-ui";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) { setError("Enter your email and password."); return; }
    setLoading(true);
    try {
      const result = await signIn.email({ email: email.trim(), password });
      if (result.error) { setError(result.error.message ?? "Invalid email or password."); return; }
      toast.success("Welcome back to PizzaHub!");
      // Synchronize the client session atom before navigating so route
      // guards see the authenticated session on the first attempt.
      await authClient.getSession().catch(() => undefined);
      const dest = await resolvePostLoginRedirect(callbackUrl);
      router.push(dest);
    } catch {
      setError("Could not sign in. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to order pizza, manage your menu, or run your dashboard.">
      <Card>
        <CardContent className="space-y-4 pt-6">
          <GoogleButton label="Continue with Google" />
          <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
            <span className="h-px flex-1 bg-border" /> or with email <span className="h-px flex-1 bg-border" />
          </div>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
            </div>
            <FieldError message={error} />
            <Button type="submit" className="w-full" disabled={loading}>{loading ? "Signing in…" : "Sign In"}</Button>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            New to PizzaHub? <Link href="/sign-up" className="font-medium text-primary hover:underline">Create an account</Link>
          </p>
        </CardContent>
      </Card>
    </AuthShell>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-14 text-center text-muted-foreground">Loading sign in…</div>}>
      <SignInForm />
    </Suspense>
  );
}
