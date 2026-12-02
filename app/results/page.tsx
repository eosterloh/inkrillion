import { Suspense } from "react";
import { ResultsScreen } from "@/components/game/results-screen";

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center p-8 text-sm text-muted-foreground">
          Loading…
        </main>
      }
    >
      <ResultsScreen />
    </Suspense>
  );
}