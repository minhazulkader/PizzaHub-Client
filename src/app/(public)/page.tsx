import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MenuCard } from "@/components/menu/menu-card";
import { Hero, CategoryGrid, CustomerReviews, WhyChoose, HowItWorks } from "@/components/home/home-sections";
import { MenuGridSkeleton } from "@/components/shared/page-states";
import { Reveal } from "@/components/shared/reveal";
import { API_URL } from "@/constants";
import type { MenuItem } from "@/types";

async function getFeatured(): Promise<MenuItem[]> {
  try {
    const res = await fetch(`${API_URL}/menu/featured`, { cache: "no-store" });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: MenuItem[] };
    return json.data ?? [];
  } catch {
    return [];
  }
}

async function FeaturedItems() {
  const featured = await getFeatured();
  if (featured.length > 0) {
    return (
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((item, i) => <MenuCard key={item._id} item={item} index={i} />)}
      </div>
    );
  }
  return (
    <div className="mt-8 rounded-xl border border-dashed py-14 text-center">
      <p className="text-lg font-semibold">No featured pizzas yet</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Our vendors are firing up their ovens. Check back shortly — or be the first to add a menu item as a vendor.
      </p>
      <Button className="mt-5" asChild><Link href="/sign-up">Become a vendor</Link></Button>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8" aria-labelledby="featured-heading">
        <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="featured-heading" className="text-3xl font-extrabold tracking-tight">Explore Our Menu</h2>
            <p className="mt-2 text-muted-foreground">Discover delicious pizzas, find your favorite, and order something you’ll love.</p>
          </div>
          <Button variant="outline" asChild><Link href="/browse-menu">Browse all <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
        </div>
        </Reveal>
        <Suspense fallback={<div className="mt-8"><MenuGridSkeleton /></div>}>
          <FeaturedItems />
        </Suspense>
      </section>
      <CategoryGrid />
      <WhyChoose />
      <HowItWorks />
      <CustomerReviews />
    </>
  );
}
