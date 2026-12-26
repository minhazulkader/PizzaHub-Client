"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, useSession, clearAccessTokenCache } from "@/lib/auth-client";
import { resolvePostLoginRedirect } from "@/lib/post-login";
import { AuthShell, GoogleButton, FieldError } from "@/components/auth/auth-ui";

function SignInForm() {
  const router = useRouter();
  const { refetch } = useSession();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      // Invalidate any cached JWT from a previous account, then synchronize
      // the client session atom (refetch sets it; a bare getSession() call
      // does not) before navigating so route guards see the authenticated
      // session — with the new account's identity — on the first attempt.
      clearAccessTokenCache();
      await refetch().catch(() => undefined);
      const dest = await resolvePostLoginRedirect(callbackUrl);
      // Invalidate the router cache before navigating: footer/menu links
      // prefetch protected routes while logged out, and the proxy's redirect
      // response for those prefetches gets cached — a soft navigation to the
      // prefetched target would then replay the cached sign-in redirect
      // instead of fetching the dashboard with the new session cookie.
      router.refresh();
      router.replace(dest);
    } catch {
      setError("Could not sign in. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to order pizza, manage your menu, or run your dashboard.">
      <div className="space-y-4">
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="font-semibold">Email</Label>
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="font-semibold">Password</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" className="pr-11" />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-1 top-1/2 flex h-9 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <FieldError message={error} />
            <Button type="submit" className="h-11 w-full" disabled={loading}>{loading ? "Signing in…" : "Sign In"}</Button>
          </form>
          <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
            <span className="h-px flex-1 bg-border" /> or continue with <span className="h-px flex-1 bg-border" />
          </div>
          <GoogleButton label="Continue with Google" />
          <p className="text-center text-sm leading-relaxed text-foreground/55">
            New to PizzaHub? <Link href="/sign-up" className="font-semibold text-primary hover:underline">Create an account</Link>
          </p>
      </div>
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
