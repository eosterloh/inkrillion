"use client";

import { TIERS, type TierId } from "@/lib/game/tiers";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TierReveal({
  tierId,
  points,
  matched,
  className,
}: {
  tierId: TierId;
  points: number;
  matched: string | null;
  className?: string;
}) {
  const tier = TIERS[tierId];
  return (
    <div
      className={cn(
        "animate-in fade-in slide-in-from-bottom-4 duration-500 rounded-2xl border bg-card/80 p-5 text-center shadow-lg backdrop-blur",
        className
      )}
    >
      <div className="text-4xl" aria-hidden>
        {tier.emoji}
      </div>
      <p className="mt-2 font-semibold tracking-tight">{tier.label}</p>
      <Badge variant="secondary" className="mt-2 text-base font-mono">
        +{points} pts
      </Badge>
      {matched && (
        <p className="text-muted-foreground mt-2 text-sm">
          Matched: <span className="text-foreground">{matched}</span>
        </p>
      )}
      <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
        {tier.blurb}
      </p>
    </div>
  );
}