import { Suspense } from "react";
import { PlayRound } from "@/components/game/play-round";

export default function PlayPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center p-8 text-sm text-muted-foreground">
          Loading…
        </main>
      }
    >
      <PlayRound />
    </Suspense>
  );
}