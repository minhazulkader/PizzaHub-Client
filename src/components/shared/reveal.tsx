"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Scroll-reveal wrapper: content is visible in SSR and on the first client
 * render (identical trees, no hidden initial styles). After mount, entrance
 * animations activate for everyone: reduced-motion users get an opacity-only
 * fade (no movement), others get fade + upward reveal. The key remount
 * applies `initial` when animations switch on, and `whileInView` replays
 * whenever the element re-enters the viewport (amount threshold prevents
 * edge flicker while continuously visible). Wrappers around content much
 * taller than the viewport must pass amount="some": a fractional amount
 * can be unreachable at scroll 0 on small screens and leave content hidden.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 16,
  amount = 0.25,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: "some" | "all" | number;
}) {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const animateIn = mounted;
  const motionProps = !animateIn
    ? {}
    : reduce
      ? { initial: { opacity: 0 }, whileInView: { opacity: 1 } }
      : { initial: { opacity: 0, y }, whileInView: { opacity: 1, y: 0 } };
  return (
    <motion.div
      key={animateIn ? "animated" : "static"}
      className={className}
      {...motionProps}
      viewport={{ margin: "-40px", amount }}
      transition={{ duration: 0.45, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
