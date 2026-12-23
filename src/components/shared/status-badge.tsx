import { Badge } from "@/components/ui/badge";

const ORDER_VARIANTS: Record<string, "warning" | "success" | "destructive" | "secondary"> = {
  pending: "warning",
  accepted: "success",
  rejected: "destructive",
  cancelled: "secondary",
};

const MENU_VARIANTS: Record<string, "warning" | "success" | "destructive" | "secondary"> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
  inactive: "secondary",
};

export function OrderStatusBadge({ status }: { status: string }) {
  return <Badge variant={ORDER_VARIANTS[status] ?? "secondary"} className="capitalize">{status}</Badge>;
}

export function MenuStatusBadge({ status }: { status: string }) {
  return <Badge variant={MENU_VARIANTS[status] ?? "secondary"} className="capitalize">{status}</Badge>;
}
