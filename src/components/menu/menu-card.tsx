import Image from "next/image";
import Link from "next/link";
import { MapPin, Store, Crown } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import type { MenuItem } from "@/types";

export function MenuCard({ item }: { item: MenuItem }) {
  const image = item.images?.[0];
  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {image ? (
          <Image src={image} alt={item.itemName} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl" aria-hidden>🍕</div>
        )}
        <Badge className="absolute left-3 top-3 bg-background/90 text-foreground">{item.category}</Badge>
        {item.isPremium && (
          <Badge className="absolute right-3 top-3 bg-amber-500 text-white">
            <Crown className="mr-1 h-3 w-3" /> Premium
          </Badge>
        )}
      </div>
      <CardContent className="flex flex-1 flex-col gap-2 pt-4">
        <h3 className="line-clamp-1 text-lg font-semibold">{item.itemName}</h3>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Store className="h-4 w-4 shrink-0" /> {item.vendorName ?? "PizzaHub Vendor"}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0" /> {item.location}
        </p>
        <p className="mt-auto pt-1 text-xl font-bold text-primary">{formatPrice(item.price)}</p>
      </CardContent>
      <CardFooter className="pt-0">
        <Button asChild className="w-full">
          <Link href={`/menu/${item._id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
