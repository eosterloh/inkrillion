"use client";

import { SUMMIT_ALTITUDE, SUMMIT_SCORE } from "@/lib/game/tiers";
import { Progress } from "@/components/ui/progress";

export function AltitudeMeter({ score }: { score: number }) {
  const altitude = score * 10;
  const pct = Math.min(100, (altitude / SUMMIT_ALTITUDE) * 100);
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-muted-foreground">Altitude</span>
        <span className="font-mono font-semibold tabular-nums">{altitude}m</span>
      </div>
      <Progress value={pct} className="h-2" aria-label="Summit progress" />
      <p className="text-muted-foreground text-center text-[11px]">
        Summit milestone {SUMMIT_ALTITUDE}m (score {SUMMIT_SCORE}+)
      </p>
      {score >= SUMMIT_SCORE && (
        <p className="text-center text-xs font-medium text-sky-600 dark:text-sky-400">
          Summit reached — the crowd carries you!
        </p>
      )}
    </div>
  );
}