import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Food prices are stored as plain BDT amounts. Format with the ৳ symbol
 * explicitly (Intl currency output varies by runtime ICU data), using
 * en-BD grouping: 50 -> "৳50", 1050 -> "৳1,050".
 */
export function formatPrice(price: number): string {
  const formatted = price.toLocaleString("en-BD", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  return `৳${formatted}`;
}

export function formatDate(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
