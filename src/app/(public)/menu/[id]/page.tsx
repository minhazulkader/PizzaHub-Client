"use client";

import { use, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Store, MessageSquareText, Minus, Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { useCurrentUser } from "@/hooks/use-current-user";
import { api, ApiClientError } from "@/lib/api-client";
import { formatPrice } from "@/lib/utils";
import { Reveal } from "@/components/shared/reveal";
import { useRealtimeConnection, useRealtimeRefresh } from "@/hooks/use-realtime";
import { useCart } from "@/components/cart/cart-provider";
import type { MenuItem } from "@/types";

export default function ItemDetailsPage({ params }: PageProps<"/menu/[id]">) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { user } = useCurrentUser();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageIdx, setImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [deliveryDate, setDeliveryDate] = useState("");
  const { addItem } = useCart();
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(`/menu/${id}`)}`);
    }
  }, [isPending, session, id, router]);

  const loadItem = useCallback(() => {
    if (!session?.user) return;
    setLoading(true);
    api.get<MenuItem>(`/menu/${id}`)
      .then((data) => { setItem(data); setError(null); })
      .catch((err) => { setError(err instanceof ApiClientError ? err.message : "Failed to load this item."); })
      .finally(() => { setLoading(false); });
  }, [id, session?.user]);

  useEffect(() => { loadItem(); }, [loadItem]);
  useRealtimeConnection();
  useRealtimeRefresh(loadItem);

  const role = user?.role ?? "customer";
  const userId = user?._id;
  const isOwnItem = Boolean(item && userId && item.vendorId === userId);
  const canOrder = Boolean(item && role === "customer" && !isOwnItem && item.status === "approved");

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!deliveryDate) { toast.error("Please choose a delivery date."); return; }
    if (address.trim().length < 5) { toast.error("Please enter a full delivery address."); return; }
    setPlacing(true);
    try {
      await api.post("/orders", { itemId: id, quantity, deliveryDate, deliveryAddress: address.trim(), message: message.trim() || undefined });
      toast.success("Order placed! The vendor will confirm shortly.");
      router.push("/dashboard/customer/orders");
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Could not place this order.");
    } finally {
      setPlacing(false);
    }
  }

  if (isPending || loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[5fr_6fr] lg:items-start">
          <Skeleton className="aspect-[16/11] w-full rounded-xl" />
          <div className="space-y-4"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-24 w-full" /></div>
        </div>
      </div>
    );
  }

  if (!session?.user) return null;

  if (error || !item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-3xl font-extrabold">Item not found</h1>
        <p className="mt-3 text-muted-foreground">{error ?? "This menu item may have been removed or is not available."}</p>
        <Button className="mt-6" asChild><Link href="/browse-menu">Back to Browse Menu</Link></Button>
      </div>
    );
  }

  const subtotal = item ? Math.round(item.price * quantity * 100) / 100 : 0;
  const todayLocal = (() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  })();

  function addToCart() {
    if (!item) return;
    // Carry any checkout details already entered here into the cart checkout
    // so the customer never has to re-enter them in the same flow.
    try {
      window.localStorage.setItem("pizzahub-checkout-draft", JSON.stringify({ deliveryDate, address, message }));
    } catch { /* storage unavailable: cart form will simply start blank */ }
    addItem({
      itemId: item._id,
      itemName: item.itemName,
      price: item.price,
      image: item.images?.[0] ?? null,
      vendorId: item.vendorId,
      vendorName: item.vendorName ?? "PizzaHub Vendor",
    }, quantity);
    toast.success(`${quantity} × ${item.itemName} added to cart.`);
  }
  const images = item.images?.length ? item.images : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[5fr_6fr] lg:items-start">
        <Reveal>
        <div>
          <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-muted shadow-sm">
            {images[imageIdx] ? (
              <Image src={images[imageIdx]} alt={item.itemName} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" priority />
            ) : (
              <div className="flex h-full items-center justify-center text-7xl" aria-hidden>🍕</div>
            )}

          </div>
          {images.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {images.map((src, i) => (
                <button key={i} onClick={() => setImageIdx(i)} className={`relative h-20 w-24 overflow-hidden rounded-lg border-2 ${i === imageIdx ? "border-primary" : "border-transparent"}`} aria-label={`View image ${i + 1}`}>
                  <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        </Reveal>

        <Reveal delay={0.08}>
        <div>
          <Badge variant="secondary">{item.category}</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{item.itemName}</h1>
          <p className="mt-3 text-muted-foreground">{item.description}</p>
          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex items-center gap-2"><Store className="h-4 w-4 text-primary" /> <span className="font-medium">{item.vendorName}</span></div>
            <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4" /> {item.location}</div>
          </dl>
          <p className="mt-5 text-3xl font-extrabold text-primary">{formatPrice(item.price)}</p>

          {canOrder ? (
            <Card className="mt-6">
              <CardHeader className="px-5 py-4"><CardTitle>Place an order</CardTitle></CardHeader>
              <CardContent className="px-5 pb-5">
                <form onSubmit={placeOrder} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label>Quantity</Label>
                    <div className="flex items-center gap-3">
                      <Button type="button" variant="outline" size="icon" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="min-w-8 text-center font-semibold" aria-live="polite">{quantity}</span>
                      <Button type="button" variant="outline" size="icon" aria-label="Increase quantity" onClick={() => setQuantity((q) => q + 1)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                      <span className="text-sm text-muted-foreground">{formatPrice(item.price)} each</span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="delivery-date">Delivery Date</Label>
                    <Input id="delivery-date" type="date" min={todayLocal} required value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="delivery-address">Delivery Address</Label>
                    <Input id="delivery-address" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, road, area, city" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="order-message"><MessageSquareText className="mr-1 inline h-4 w-4" /> Message / Special Instructions (optional)</Label>
                    <Input id="order-message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Extra cheese, less spicy…" />
                  </div>
                  <p className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal ({quantity} × {formatPrice(item.price)})</span>
                    <span className="font-bold">{formatPrice(subtotal)}</span>
                  </p>
                  <Button type="submit" className="w-full" disabled={placing}>{placing ? "Placing order…" : "Order Now"}</Button>
                  <Button type="button" variant="outline" className="w-full" onClick={addToCart}>
                    <ShoppingCart className="mr-1 h-4 w-4" /> Add to Cart
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">No payment is taken for pizza orders — the vendor confirms first.</p>
                </form>
              </CardContent>
            </Card>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
              {isOwnItem
                ? "This is your own menu item, so you cannot order it. Manage it from your vendor dashboard."
                : role !== "customer"
                  ? "Only customer accounts can place orders. Switch to a customer account to order."
                  : "This item is not currently available for ordering."}
              {isOwnItem && <div className="mt-3"><Button asChild variant="outline"><Link href="/dashboard/vendor/menu">Manage my menu</Link></Button></div>}
            </div>
          )}
        </div>
        </Reveal>
      </div>
    </div>
  );
}
