import { Suspense } from "react";
import { BrowseMenuClient } from "@/components/menu/browse-menu";
import { MenuGridSkeleton } from "@/components/shared/page-states";
import { Reveal } from "@/components/shared/reveal";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Browse Menu" };

export default function BrowseMenuPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Reveal>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Browse Menu</h1>
        <p className="mb-8 mt-2 max-w-2xl text-muted-foreground">
          Every approved pizza from our vendors. Search, filter by category or location, and sort by price.
        </p>
      </Reveal>
      <Suspense fallback={<MenuGridSkeleton />}>
        <BrowseMenuClient />
      </Suspense>
    </div>
  );
}
