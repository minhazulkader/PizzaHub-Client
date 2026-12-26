import Image from "next/image";
import Link from "next/link";
import { MapPin, Store } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { Reveal } from "@/components/shared/reveal";
import type { MenuItem } from "@/types";

export function MenuCard({ item, index = 0 }: { item: MenuItem; index?: number }) {
  const image = item.images?.[0];
  return (
    <Reveal className="h-full" delay={Math.min(index, 6) * 0.06}>
    <Card className="group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        {image ? (
          <Image src={image} alt={item.itemName} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl" aria-hidden>🍕</div>
        )}
        <Badge className="absolute left-3 top-3 bg-background/90 text-foreground">{item.category}</Badge>
      </div>
      <CardContent className="flex flex-1 flex-col gap-1 px-4 pb-3 pt-3">
        <h3 className="line-clamp-1 text-base font-semibold leading-snug">{item.itemName}</h3>
        <p className="line-clamp-2 text-[13px] leading-snug text-muted-foreground">{item.description}</p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Store className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{item.vendorName ?? "PizzaHub Vendor"}</span>
        </p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" /> {item.location}
        </p>
        <p className="mt-auto pt-1.5 text-lg font-bold leading-tight text-primary">{formatPrice(item.price)}</p>
      </CardContent>
      <CardFooter className="px-4 pb-4 pt-0">
        <Button asChild className="w-full">
          {/* prefetch disabled: /menu/* is proxy-protected; a logged-out prefetch
              would cache the proxy's sign-in redirect and break post-login
              soft navigation back to this item (see footer note). */}
          <Link href={`/menu/${item._id}`} prefetch={false}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
    </Reveal>
  );
}
