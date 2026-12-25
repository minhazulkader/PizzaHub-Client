"use client";

import { Pizza } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";
import { toast } from "sonner";
import type { ReactNode } from "react";
import { Reveal } from "@/components/shared/reveal";
import { Card, CardContent } from "@/components/ui/card";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <Reveal>
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground" aria-hidden="true">
            <Pizza className="h-5 w-5" />
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight">{title}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{subtitle}</p>
        </div>
      </Reveal>
      <Reveal>
        <Card className="border-border bg-white shadow-xl dark:bg-card">
          <CardContent className="px-5 pb-6 pt-6 sm:px-6">{children}</CardContent>
        </Card>
      </Reveal>
    </div>
  );
}

export function GoogleButton({ label, roleIntent }: { label: string; roleIntent?: string }) {
  async function handle() {
    try {
      if (roleIntent) window.localStorage.setItem("pizzahub-intended-role", roleIntent);
      const result = await signIn.social({ provider: "google", callbackURL: "/sign-in/google-done" });
      if (result && "error" in result && result.error) throw new Error(result.error.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Google sign-in failed. Please try again.");
    }
  }
  return (
    <Button type="button" variant="outline" className="h-11 w-full hover:bg-neutral-100 hover:text-foreground dark:hover:bg-neutral-800" onClick={handle}>
      <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
        <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.3v3.1C3.3 21.3 7.3 24 12 24z" />
        <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.8V6.5H1.3a12 12 0 0 0 0 11l4.1-3.1z" />
        <path fill="#EA4335" d="M12 4.8c1.7 0 3 .8 4.1 1.9l3.1-3C17.3 2.1 14.8 1 12 1 7.3 1 3.3 3.7 1.3 6.5l4.1 3.1C6.3 6.9 8.9 4.8 12 4.8z" />
      </svg>
      {label}
    </Button>
  );
}

export function FieldError({ message }: { message?: string | null }) {
  if (!message) return null;
  return <p className="text-sm text-destructive" role="alert">{message}</p>;
}
