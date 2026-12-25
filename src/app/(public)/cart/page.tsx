"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/shared/page-states";
import { Reveal } from "@/components/shared/reveal";
import { useCart } from "@/components/cart/cart-provider";
import { useSession } from "@/lib/auth-client";
import { api, ApiClientError } from "@/lib/api-client";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

interface BatchResult {
  orders: Order[];
  total: number;
}

export default function CartPage() {
  const router = useRouter();
  const { items, subtotal, setQuantity, removeItem, clear } = useCart();
  const { data: session } = useSession();
  const [deliveryDate, setDeliveryDate] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [placing, setPlacing] = useState(false);

  // Prefill checkout details carried over from the item-details form
  // (entered before choosing Add to Cart) so nothing is asked twice.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("pizzahub-checkout-draft");
      if (!raw) return;
      const draft = JSON.parse(raw) as { deliveryDate?: string; address?: string; message?: string };
      if (draft.deliveryDate) setDeliveryDate(draft.deliveryDate);
      if (draft.address) setAddress(draft.address);
      if (draft.message) setMessage(draft.message);
    } catch { /* corrupted draft: start blank */ }
  }, []);
  const todayLocal = (() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  })();

  async function checkout(e: React.FormEvent) {
    e.preventDefault();
    if (!deliveryDate) { toast.error("Please choose a delivery date."); return; }
    if (address.trim().length < 5) { toast.error("Please enter a full delivery address."); return; }
    if (!session?.user) {
      router.push("/sign-in?callbackUrl=%2Fcart");
      return;
    }
    setPlacing(true);
    try {
      const result = await api.post<BatchResult>("/orders/batch", {
        items: items.map((i) => ({ itemId: i.itemId, quantity: i.quantity })),
        deliveryDate,
        deliveryAddress: address.trim(),
        message: message.trim() || undefined,
      });
      clear();
      try { window.localStorage.removeItem("pizzahub-checkout-draft"); } catch { /* ignore */ }
      toast.success(`${result.orders.length} order${result.orders.length === 1 ? "" : "s"} placed — ${formatPrice(result.total)}. The vendor${result.orders.length === 1 ? "" : "s"} will confirm shortly.`);
      router.push("/dashboard/customer/orders");
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Could not place your orders.");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Reveal>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Your Cart</h1>
        <p className="mb-8 mt-2 text-muted-foreground">Review items and quantities, then place your order.</p>
      </Reveal>

      {items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          description="Browse pizzas and add items — quantities and totals update here automatically."
          actionHref="/browse-menu"
          actionLabel="Browse pizzas"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {items.map((item, i) => (
              <Reveal key={item.itemId} delay={Math.min(i, 6) * 0.05}>
                <Card>
                  <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:gap-4">
                    <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:h-20 sm:w-24">
                      {item.image ? (
                        <Image src={item.image} alt={item.itemName} fill sizes="96px" className="object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-2xl" aria-hidden>🍕</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{item.itemName}</p>
                      <p className="text-sm text-muted-foreground">{item.vendorName} · {formatPrice(item.price)} each</p>
                      <div className="mt-2 flex items-center gap-2">
                        <Button type="button" variant="outline" size="icon" aria-label={`Decrease quantity of ${item.itemName}`} disabled={item.quantity <= 1} onClick={() => setQuantity(item.itemId, item.quantity - 1)}>
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="min-w-8 text-center font-semibold" aria-live="polite">{item.quantity}</span>
                        <Button type="button" variant="outline" size="icon" aria-label={`Increase quantity of ${item.itemName}`} onClick={() => setQuantity(item.itemId, item.quantity + 1)}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:shrink-0 sm:flex-col sm:items-end">
                      <p className="font-bold">{formatPrice(Math.round(item.price * item.quantity * 100) / 100)}</p>
                      <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${item.itemName} from cart`} onClick={() => removeItem(item.itemId)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.08}>
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><ShoppingCart className="h-5 w-5" /> Checkout</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={checkout} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="cart-date">Delivery Date</Label>
                    <Input id="cart-date" type="date" min={todayLocal} required value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cart-address">Delivery Address</Label>
                    <Input id="cart-address" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, road, area, city" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cart-message">Message / Special Instructions (optional)</Label>
                    <Input id="cart-message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Extra cheese, less spicy…" />
                  </div>
                  <dl className="space-y-1.5 border-t pt-3 text-sm">
                    <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
                    <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{formatPrice(subtotal)}</dd></div>
                  </dl>
                  <Button type="submit" className="w-full" disabled={placing}>
                    {placing ? "Placing orders…" : `Place Order · ${formatPrice(subtotal)}`}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">No payment is taken for food orders — each vendor confirms first. Items from different restaurants become separate orders.</p>
                  <p className="text-center text-sm"><Link href="/browse-menu" className="text-primary hover:underline">Continue browsing</Link></p>
                </form>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      )}
    </div>
  );
}
