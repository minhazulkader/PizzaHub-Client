"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { resolvePostLoginRedirect } from "@/lib/post-login";

/** Landing page after Google OAuth: applies role intent, then routes by real DB role. */
export default function GoogleDonePage() {
  const router = useRouter();
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const dest = await resolvePostLoginRedirect(null);
      if (!cancelled) { router.replace(dest); router.refresh(); }
    })();
    return () => { cancelled = true; };
  }, [router]);

  return (
    <div className="flex flex-col items-center gap-3 px-4 py-24 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
      <p className="text-muted-foreground">Finishing your sign-in…</p>
    </div>
  );
}
