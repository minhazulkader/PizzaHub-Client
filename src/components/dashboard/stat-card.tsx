import { Card, CardContent } from "@/components/ui/card";
import { Reveal } from "@/components/shared/reveal";
import type { LucideIcon } from "lucide-react";

export function StatCard({ label, value, icon: Icon, hint, index = 0 }: { label: string; value: string | number; icon: LucideIcon; hint?: string; index?: number }) {
  return (
    <Reveal className="h-full" delay={index * 0.06}>
    <Card className="h-full">
      <CardContent className="flex items-start justify-between pt-6">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-3xl font-extrabold">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </span>
      </CardContent>
    </Card>
    </Reveal>
  );
}
