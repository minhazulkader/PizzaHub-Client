import Link from "next/link";
import { Pizza } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <Pizza className="h-14 w-14 text-primary" aria-hidden />
      <h1 className="text-4xl font-extrabold">404 — Slice Not Found</h1>
      <p className="text-muted-foreground">This page went missing from the oven. Head back to the menu to find something delicious.</p>
      <div className="flex gap-3">
        <Button asChild><Link href="/">Go Home</Link></Button>
        <Button variant="outline" asChild><Link href="/browse-menu">Browse Menu</Link></Button>
      </div>
    </div>
  );
}
