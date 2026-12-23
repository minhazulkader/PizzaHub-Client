"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Store, Crown, CalendarDays, MessageSquareText } from "lucide-react";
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
  const [deliveryDate, setDeliveryDate] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(`/menu/${id}`)}`);
    }
  }, [isPending, session, id, router]);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    setLoading(true);
    api.get<MenuItem>(`/menu/${id}`)
      .then((data) => { if (!cancelled) setItem(data); })
      .catch((err) => { if (!cancelled) setError(err instanceof ApiClientError ? err.message : "Failed to load this item."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, session?.user]);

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
      await api.post("/orders", { itemId: id, deliveryDate, deliveryAddress: address.trim(), message: message.trim() || undefined });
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
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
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

  const today = new Date().toISOString().slice(0, 10);
  const images = item.images?.length ? item.images : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
            {images[imageIdx] ? (
              <Image src={images[imageIdx]} alt={item.itemName} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" priority />
            ) : (
              <div className="flex h-full items-center justify-center text-7xl" aria-hidden>🍕</div>
            )}
            {item.isPremium && <Badge className="absolute right-4 top-4 bg-amber-500 text-white"><Crown className="mr-1 h-3 w-3" /> Premium Vendor</Badge>}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((src, i) => (
                <button key={i} onClick={() => setImageIdx(i)} className={`relative h-20 w-24 overflow-hidden rounded-lg border-2 ${i === imageIdx ? "border-primary" : "border-transparent"}`} aria-label={`View image ${i + 1}`}>
                  <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Badge variant="secondary">{item.category}</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{item.itemName}</h1>
          <p className="mt-3 text-muted-foreground">{item.description}</p>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex items-center gap-2"><Store className="h-4 w-4 text-primary" /> <span className="font-medium">{item.vendorName}</span>{item.isPremium && <Badge variant="warning">Premium</Badge>}</div>
            <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4" /> {item.location}</div>
          </dl>
          <p className="mt-6 text-3xl font-extrabold text-primary">{formatPrice(item.price)}</p>

          {canOrder ? (
            <Card className="mt-8">
              <CardHeader><CardTitle>Place an order</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={placeOrder} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="delivery-date"><CalendarDays className="mr-1 inline h-4 w-4" /> Delivery Date</Label>
                    <Input id="delivery-date" type="date" min={today} required value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="delivery-address">Delivery Address</Label>
                    <Input id="delivery-address" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, road, area, city" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="order-message"><MessageSquareText className="mr-1 inline h-4 w-4" /> Message / Special Instructions (optional)</Label>
                    <Input id="order-message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Extra cheese, less spicy…" />
                  </div>
                  <Button type="submit" className="w-full" disabled={placing}>{placing ? "Placing order…" : "Order Now"}</Button>
                  <p className="text-center text-xs text-muted-foreground">No payment is taken for pizza orders — the vendor confirms first.</p>
                </form>
              </CardContent>
            </Card>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
              {isOwnItem
                ? "This is your own menu item, so you cannot order it. Manage it from your vendor dashboard."
                : role !== "customer"
                  ? "Only customer accounts can place orders. Switch to a customer account to order."
                  : "This item is not currently available for ordering."}
              {isOwnItem && <div className="mt-3"><Button asChild variant="outline"><Link href="/dashboard/vendor/menu">Manage my menu</Link></Button></div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
