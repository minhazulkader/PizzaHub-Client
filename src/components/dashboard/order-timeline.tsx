import { Check, Clock3, X, Ban } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

const FLOW: OrderStatus[] = ["pending", "accepted", "rejected", "cancelled"];

/** Visual timeline derived strictly from the order's real MongoDB status/history (Optional 2). */
export function OrderTimeline({ order }: { order: Order }) {
  const history = order.statusHistory ?? [];
  const atFor = (s: OrderStatus) => {
    const entry = [...history].reverse().find((h) => h.status === s);
    return entry ? formatDate(entry.at) : null;
  };
  const isTerminal = order.status !== "pending";
  const steps: { status: OrderStatus; label: string; sub: string | null; icon: typeof Clock3; tone: string }[] = [
    { status: "pending", label: "Order placed", sub: atFor("pending") ?? formatDate(order.createdAt), icon: Clock3, tone: "bg-amber-500" },
    ...(order.status === "accepted" || history.some((h) => h.status === "accepted")
      ? [{ status: "accepted" as OrderStatus, label: "Accepted by vendor", sub: atFor("accepted"), icon: Check, tone: "bg-green-600" }]
      : []),
    ...(order.status === "rejected" || history.some((h) => h.status === "rejected")
      ? [{ status: "rejected" as OrderStatus, label: "Rejected by vendor", sub: atFor("rejected"), icon: X, tone: "bg-red-600" }]
      : []),
    ...(order.status === "cancelled" || history.some((h) => h.status === "cancelled")
      ? [{ status: "cancelled" as OrderStatus, label: "Cancelled", sub: atFor("cancelled"), icon: Ban, tone: "bg-zinc-500" }]
      : []),
    ...(!isTerminal
      ? [{ status: "accepted" as OrderStatus, label: "Awaiting vendor response", sub: null, icon: Clock3, tone: "bg-muted text-muted-foreground" }]
      : []),
  ];

  return (
    <ol className="relative ml-3 space-y-6 border-l-2 border-dashed border-border pl-8" aria-label="Order status timeline">
      {steps.map((step, i) => (
        <li key={`${step.status}-${i}`} className="relative">
          <span className={cn("absolute -left-[43px] flex h-7 w-7 items-center justify-center rounded-full text-white", step.tone)} aria-hidden>
            <step.icon className="h-4 w-4" />
          </span>
          <p className="font-medium">{step.label}</p>
          <p className="text-sm capitalize text-muted-foreground">{step.status}{step.sub ? ` · ${step.sub}` : ""}</p>
        </li>
      ))}
      <span className="hidden">{FLOW.join(",")}</span>
    </ol>
  );
}
