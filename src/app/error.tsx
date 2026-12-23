"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <h1 className="text-3xl font-extrabold">Something went wrong</h1>
      <p className="text-muted-foreground">An unexpected error occurred. Please try again — if it keeps happening, come back shortly.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
