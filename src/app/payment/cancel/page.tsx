import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Reveal } from "@/components/shared/reveal";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Reveal>
      <Card className="mx-auto max-w-lg">
        <CardContent className="space-y-4 pt-8 text-center">
          <XCircle className="mx-auto h-12 w-12 text-muted-foreground" aria-hidden />
          <h1 className="text-2xl font-extrabold">Checkout cancelled</h1>
          <p className="text-sm text-muted-foreground">
            No payment was taken and your plan remains unchanged. You can return to your dashboard and try again whenever you are ready.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button asChild><Link href="/dashboard/vendor/subscription">Back to Subscription</Link></Button>
            <Button variant="outline" asChild><Link href="/dashboard/vendor">Vendor Dashboard</Link></Button>
          </div>
        </CardContent>
      </Card>
      </Reveal>
    </div>
  );
}
