"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Store, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { signUp, useSession, clearAccessTokenCache } from "@/lib/auth-client";
import { resolvePostLoginRedirect } from "@/lib/post-login";
import { validatePassword } from "@/constants";
import { AuthShell, GoogleButton, FieldError } from "@/components/auth/auth-ui";
import type { Role } from "@/types";

export default function SignUpPage() {
  const router = useRouter();
  const { refetch } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Role>("customer");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) { setError("Please enter your full name."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Please enter a valid email address."); return; }
    const pwError = validatePassword(password);
    if (pwError) { setError(pwError); return; }
    if (role !== "customer" && role !== "vendor") { setError("Please choose Customer or Vendor."); return; }

    setLoading(true);
    try {
      const result = await signUp.email({
        email: email.trim(),
        password,
        name: name.trim(),
        // Additional field (input:true server-side); server never allows "admin".
        role: role as "customer" | "vendor",
      } as Parameters<typeof signUp.email>[0]);
      if (result.error) { setError(result.error.message ?? "Could not create your account."); return; }
      toast.success("Account created — welcome to PizzaHub!");
      // Same session/token synchronization as sign-in: fresh JWT for the new
      // account, session atom settled via refetch, then replace navigation.
      clearAccessTokenCache();
      await refetch().catch(() => undefined);
      const dest = await resolvePostLoginRedirect(null);
      // Same router-cache invalidation as sign-in (see sign-in page): drops
      // any logged-out prefetch redirects for protected routes.
      router.refresh();
      router.replace(dest);
    } catch {
      setError("Could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Order as a customer, or sell your pizzas as a vendor.">
      <div className="space-y-4">
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label id="role-label">Account Role</Label>
              <div role="radiogroup" aria-labelledby="role-label" className="flex gap-1 rounded-xl border bg-muted p-1">
                {([
                  { value: "customer", label: "Customer", Icon: User },
                  { value: "vendor", label: "Vendor", Icon: Store },
                ] as const).map((option) => {
                  const selected = role === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setRole(option.value)}
                      className={cn(
                        "flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        selected
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <option.Icon className="h-4 w-4" aria-hidden="true" />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters, upper + lower case" className="pr-11" />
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
              <p className="text-xs text-muted-foreground">Minimum 6 characters with at least one uppercase and one lowercase letter.</p>
            </div>
            <FieldError message={error} />
            <Button type="submit" className="h-11 w-full" disabled={loading}>{loading ? "Creating account…" : "Sign Up"}</Button>
          </form>
          <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
            <span className="h-px flex-1 bg-border" /> or continue with <span className="h-px flex-1 bg-border" />
          </div>
          <GoogleButton label="Continue with Google" roleIntent={role} />
          <p className="text-center text-sm leading-relaxed text-foreground/75">
            Already have an account? <Link href="/sign-in" className="font-semibold text-primary hover:underline">Sign In</Link>
          </p>
      </div>
    </AuthShell>
  );
}
