"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { dateKeyFor } from "@/lib/game/daily";
import { buildShareText } from "@/lib/game/share";
import { loadDailyResult, loadLastResult } from "@/lib/game/storage";
import type { RoundResult } from "@/lib/game/types";
import { altitudeFromScore, SUMMIT_SCORE, TIERS } from "@/lib/game/tiers";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ResultsScreen() {
  const params = useSearchParams();
  const [copied, setCopied] = useState(false);
  // Rendered client-only (useSearchParams under Suspense), so storage is safe.
  const [result] = useState<RoundResult | null>(() => readResult(params));

  if (!result) {
    return (
      <main className="mx-auto flex max-w-lg flex-1 flex-col justify-center gap-4 px-4 py-12 text-center">
        <p className="text-muted-foreground text-sm">No results saved yet.</p>
        <Link href="/" className={buttonVariants()}>
          Play Crowd Swell
        </Link>
      </main>
    );
  }

  const altitude = altitudeFromScore(result.totalScore);
  const share = buildShareText(result);
  const summit = result.totalScore >= SUMMIT_SCORE;

  async function copyShare() {
    try {
      await navigator.clipboard.writeText(share);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-8 pb-12">
      <header className="text-center">
        <p className="text-muted-foreground text-sm">
          {result.mode === "daily" ? "Daily ascent" : "Practice wave"} complete
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          {result.totalScore} points
        </h1>
        <p className="text-muted-foreground mt-1 font-mono text-sm">
          Altitude {altitude}m
          {summit && (
            <Badge className="ml-2 bg-sky-600 hover:bg-sky-600">Summit</Badge>
          )}
        </p>
      </header>

      <Card className="border-sky-200/60 bg-sky-50/50 dark:border-sky-900/40 dark:bg-sky-950/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Share your line</CardTitle>
          <CardDescription>Emoji summary — one icon per answer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-3xl tracking-wide" aria-label="Share emojis">
            {result.answers.map((a, i) => (
              <span key={i}>{TIERS[a.tierId].emoji}</span>
            ))}
          </p>
          <pre className="text-muted-foreground whitespace-pre-wrap rounded-lg border bg-background p-3 text-xs leading-relaxed">
            {share}
          </pre>
          <Button className="w-full" onClick={() => void copyShare()}>
            {copied ? "Copied!" : "Copy share text"}
          </Button>
        </CardContent>
      </Card>

      <ul className="space-y-3">
        {result.answers.map((a, i) => {
          const tier = TIERS[a.tierId];
          return (
            <li
              key={i}
              className="flex gap-3 rounded-xl border bg-card p-3 text-sm"
            >
              <span className="text-xl" aria-hidden>
                {tier.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-muted-foreground text-xs">
                  {result.prompts[i]?.text}
                </p>
                <p className="font-medium truncate">
                  {a.raw}
                  {a.matched && a.matched !== a.raw && (
                    <span className="text-muted-foreground font-normal">
                      {" "}
                      → {a.matched}
                    </span>
                  )}
                </p>
                <p className="text-muted-foreground text-xs">
                  {tier.label} · +{a.points}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-2">
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "secondary" }), "w-full")}
        >
          Home
        </Link>
        {result.mode === "practice" && (
          <Link
            href="/play?mode=practice"
            className={cn(buttonVariants({ variant: "outline" }), "w-full")}
          >
            Another practice
          </Link>
        )}
      </div>
    </main>
  );
}
function readResult(params: URLSearchParams): RoundResult | null {
  if (typeof window === "undefined") return null;
  const fromSession = sessionStorage.getItem("crowd-swell-result");
  if (fromSession) {
    try {
      return JSON.parse(fromSession) as RoundResult;
    } catch {
      /* fall through */
    }
  }
  const mode = params.get("mode");
  const date = params.get("date");
  if (mode === "daily" && date) return loadDailyResult(date);
  return loadDailyResult(dateKeyFor()) ?? loadLastResult();
}
