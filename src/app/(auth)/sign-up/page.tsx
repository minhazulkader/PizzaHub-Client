"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { signUp } from "@/lib/auth-client";
import { resolvePostLoginRedirect } from "@/lib/post-login";
import { validatePassword } from "@/constants";
import { AuthShell, GoogleButton, FieldError } from "@/components/auth/auth-ui";
import type { Role } from "@/types";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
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
        image: image.trim() || undefined,
        // Additional field (input:true server-side); server never allows "admin".
        role: role as "customer" | "vendor",
      } as Parameters<typeof signUp.email>[0]);
      if (result.error) { setError(result.error.message ?? "Could not create your account."); return; }
      toast.success("Account created — welcome to PizzaHub!");
      const dest = await resolvePostLoginRedirect(null);
      router.push(dest);
      router.refresh();
    } catch {
      setError("Could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Order as a customer, or sell your pizzas as a vendor.">
      <Card>
        <CardContent className="space-y-4 pt-6">
          <GoogleButton label="Continue with Google" roleIntent={role} />
          <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
            <span className="h-px flex-1 bg-border" /> or with email <span className="h-px flex-1 bg-border" />
          </div>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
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
              <Input id="password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters, upper + lower case" />
              <p className="text-xs text-muted-foreground">Minimum 6 characters with at least one uppercase and one lowercase letter.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="image">Profile Image URL <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Input id="image" type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" />
            </div>
            <div className="space-y-1.5">
              <Label>Account Role</Label>
              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger aria-label="Account role"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer">Customer</SelectItem>
                  <SelectItem value="vendor">Vendor / Restaurant Owner</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Admin accounts are assigned by PizzaHub staff only.</p>
            </div>
            <FieldError message={error} />
            <Button type="submit" className="w-full" disabled={loading}>{loading ? "Creating account…" : "Sign Up"}</Button>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account? <Link href="/sign-in" className="font-medium text-primary hover:underline">Sign In</Link>
          </p>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
