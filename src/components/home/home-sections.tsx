"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, Clock3, Flame, Leaf, MousePointerClick, Search, ShoppingBag, Star, UtensilsCrossed } from "lucide-react";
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
    <section className="relative overflow-hidden bg-red-950 text-white">
      <motion.div
        key={animateIn ? "bg-animated" : "bg-static"}
        {...(animateIn ? { initial: { opacity: 0 }, animate: { opacity: 1 } } : {})}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="absolute inset-0"
        aria-hidden="true"
      >
        <Image
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=2000&q=80"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-red-950/95 via-red-950/75 to-red-950/25" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <motion.div key={animateIn ? "text-animated" : "text-static"} className="max-w-2xl" {...anim} transition={{ duration: 0.6, ease: "easeOut" }}>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
            <Flame className="h-4 w-4" /> Wood-fired flavour, local vendors
          </p>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Hot &amp; Fresh Pizza Delivered to Your Door
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/85">
            PizzaHub brings together trusted local pizzerias on one menu. Search by craving, category or neighbourhood — then sit back while it bakes.
          </p>
          <div className="mt-8">
            <Button size="lg" className="group bg-white text-red-950 hover:bg-white/90" asChild>
              <Link href="/browse-menu">Explore Our Pizza Menu <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" /></Link>
            </Button>
          </div>
          <ul className="mt-10 grid max-w-xl gap-4 text-sm sm:grid-cols-3">
            <li className="flex items-start gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15"><Flame className="h-4.5 w-4.5" /></span>
              <span><span className="block font-semibold">Freshly Prepared</span><span className="block text-white/75">Made fresh when you order.</span></span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15"><MousePointerClick className="h-4.5 w-4.5" /></span>
              <span><span className="block font-semibold">Easy Online Ordering</span><span className="block text-white/75">Find your favorite pizza and order with ease.</span></span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15"><BadgeCheck className="h-4.5 w-4.5" /></span>
              <span><span className="block font-semibold">Admin-Approved Menu</span><span className="block text-white/75">Explore reviewed and approved menu items.</span></span>
            </li>
          </ul>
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

const REVIEWS = [
  { quote: "The pizza was delicious, fresh, and full of flavor. Definitely ordering again!", name: "Rahim Khan", date: "December 2026" },
  { quote: "Loved the experience! The ordering process was smooth and the pizza arrived perfectly.", name: "Nusrat Jahan", date: "December 2026" },
  { quote: "Great taste, excellent service, and a really easy way to satisfy my pizza cravings.", name: "Sakib Ahmed", date: "December 2026" },
];

function initialsOf(name: string): string {
  return name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export function CustomerReviews() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-labelledby="reviews-heading">
      <Reveal>
        <div className="text-center">
          <h2 id="reviews-heading" className="text-3xl font-extrabold tracking-tight">What Our Customers Say</h2>
          <p className="mt-2 text-muted-foreground">Good food, happy moments, and love from our customers.</p>
        </div>
      </Reveal>
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {REVIEWS.map((r, i) => (
          <Reveal key={r.name} className="h-full" delay={i * 0.08}>
            <Card className="flex h-full flex-col transition hover:-translate-y-1 hover:shadow-md">
              <CardContent className="relative flex flex-1 flex-col pt-6">
                <div className="absolute right-5 top-6 flex gap-0.5" role="img" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                  ))}
                </div>
                <div className="flex items-center gap-3 pr-28">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary" aria-hidden="true">
                    {initialsOf(r.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.date}</p>
                  </div>
                </div>
                <p className="mt-4 flex-1 leading-relaxed">“{r.quote}”</p>
              </CardContent>
            </Card>
          </Reveal>
        ))}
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
