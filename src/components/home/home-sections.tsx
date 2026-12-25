"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, Clock3, Flame, Leaf, Search, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORIES } from "@/constants";
import { Reveal } from "@/components/shared/reveal";

const CATEGORY_META: Record<string, { emoji: string; blurb: string }> = {
  "Classic Pizzas": { emoji: "🍕", blurb: "Margherita, pepperoni & timeless favourites" },
  "Vegetarian Pizzas": { emoji: "🥬", blurb: "Garden-fresh veggies, zero compromise" },
  "Meat Lovers": { emoji: "🥓", blurb: "Loaded with premium meats" },
  "Specialty / Gourmet Pizzas": { emoji: "👨‍🍳", blurb: "Chef-crafted signatures & limited bakes" },
  "Sides & Appetizers": { emoji: "🍗", blurb: "Wings, garlic bread & more to share" },
  "Beverages & Desserts": { emoji: "🍮", blurb: "Chilled drinks and sweet finishes" },
};

export function Hero() {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  // Server and first client render are identical (no animation props, content
  // visible); entrance animations enable after mount for everyone —
  // reduced-motion users get an opacity-only fade, others fade + rise.
  // The key remount applies `initial` on enable.
  const animateIn = mounted;
  const anim = !animateIn
    ? {}
    : reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
      : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 } };
  return (
    <section className="overflow-hidden bg-gradient-to-br from-red-950 via-[#7c2d12] to-orange-600 text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <motion.div key={animateIn ? "text-animated" : "text-static"} {...anim} transition={{ duration: 0.6, ease: "easeOut" }}>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
            <Flame className="h-4 w-4" /> Wood-fired flavour, local vendors
          </p>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Hot &amp; Fresh Pizza Delivered to Your Door
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/85">
            PizzaHub brings together trusted local pizzerias on one menu. Search by craving, category or neighbourhood — then sit back while it bakes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/browse-menu">Explore Pizza Menu <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
            <Button size="lg" className="bg-white text-red-950 hover:bg-white/90" asChild>
              <Link href="/sign-up">Sell on PizzaHub</Link>
            </Button>
          </div>
          <dl className="mt-10 flex flex-wrap gap-8 text-sm">
            <div><dt className="sr-only">Categories</dt><dd className="text-2xl font-bold">6</dd><dd className="text-white/75">Curated categories</dd></div>
            <div><dt className="sr-only">Approval</dt><dd className="text-2xl font-bold">100%</dd><dd className="text-white/75">Admin-approved menu</dd></div>
            <div><dt className="sr-only">Freshness</dt><dd className="text-2xl font-bold">Made to order</dd><dd className="text-white/75">No heat lamps, ever</dd></div>
          </dl>
        </motion.div>
        <motion.div
          key={animateIn ? "image-animated" : "image-static"}
          {...(animateIn ? (reduce ? { initial: { opacity: 0 }, animate: { opacity: 1 } } : { initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 } }) : {})}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl"
        >
          <Image
            src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=80"
            alt="Freshly baked pizza with melted cheese"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}

export function CategoryGrid() {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  // Same mounted gate as Hero: visible by default (identical SSR/first
  // client render); after mount everyone animates — reduced-motion users
  // fade only, others fade + rise; replays on viewport re-entry.
  const animateIn = mounted;
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-labelledby="categories-heading">
      <Reveal>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="categories-heading" className="text-3xl font-extrabold tracking-tight">What are you craving?</h2>
          <p className="mt-2 text-muted-foreground">Pick a category — we will filter the live menu for you.</p>
        </div>
        <Button variant="outline" asChild><Link href="/browse-menu">View full menu <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
      </div>
      </Reveal>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat, i) => {
          const meta = CATEGORY_META[cat];
          return (
            <motion.div key={`${cat}-${animateIn ? "animated" : "static"}`} className="h-full" {...(animateIn ? (reduce ? { initial: { opacity: 0 }, whileInView: { opacity: 1 } } : { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 } }) : {})} viewport={{ margin: "-40px", amount: 0.25 }} transition={{ duration: 0.4, delay: i * 0.05, ease: "easeOut" }}>
              <Link href={`/browse-menu?category=${encodeURIComponent(cat)}`} className="group block h-full">
                <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:border-primary group-hover:shadow-md">
                  <CardContent className="flex items-center gap-4 pt-6">
                    <span className="text-4xl" aria-hidden>{meta?.emoji}</span>
                    <span>
                      <span className="block font-semibold group-hover:text-primary">{cat}</span>
                      <span className="block text-sm text-muted-foreground">{meta?.blurb}</span>
                    </span>
                    <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

const WHY = [
  { icon: BadgeCheck, title: "Approved vendors only", text: "Every menu item is reviewed by a PizzaHub admin before it can appear publicly. No mystery listings." },
  { icon: Flame, title: "Baked to order", text: "Your order goes to the vendor's kitchen when you place it — nothing sits under a heat lamp waiting." },
  { icon: Clock3, title: "Clear order statuses", text: "Pending, accepted, rejected or cancelled — you always know exactly where your pizza stands." },
  { icon: Leaf, title: "Local & fresh", text: "Neighbourhood pizzerias with real locations near you, not dark-kitchen clones." },
];

export function WhyChoose() {
  return (
    <section className="border-y bg-muted/40" aria-labelledby="why-heading">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <h2 id="why-heading" className="text-center text-3xl font-extrabold tracking-tight">Why Choose PizzaHub?</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w, i) => (
            <Reveal key={w.title} className="h-full" delay={i * 0.06}>
              <Card className="h-full transition hover:-translate-y-1 hover:shadow-md">
                <CardContent className="pt-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary"><w.icon className="h-5 w-5" /></span>
                  <h3 className="mt-4 font-semibold">{w.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{w.text}</p>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { icon: Search, title: "Browse & search", text: "Filter by category or location, sort by price, and find your perfect slice." },
  { icon: ShoppingBag, title: "Place your order", text: "Pick a delivery date and address on the item page. The vendor confirms your order." },
  { icon: UtensilsCrossed, title: "Hot at your door", text: "Accepted orders are baked fresh and delivered. Track every status in your dashboard." },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-labelledby="how-heading">
      <Reveal>
        <h2 id="how-heading" className="text-center text-3xl font-extrabold tracking-tight">How PizzaHub Works</h2>
      </Reveal>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <Reveal key={s.title} className="h-full" delay={i * 0.08}>
            <div className="relative h-full rounded-xl border bg-card p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <span className="absolute left-4 top-4 text-sm font-bold text-primary">Step {i + 1}</span>
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground"><s.icon className="h-6 w-6" /></span>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10" delay={0.1}>
        <div className="text-center">
          <Button size="lg" asChild><Link href="/browse-menu">Start ordering <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
        </div>
      </Reveal>
    </section>
  );
}
