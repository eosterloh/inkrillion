"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { dateKeyFor, GAME_TAGLINE, GAME_TITLE } from "@/lib/game/daily";
import { loadDailyResult, loadLastResult } from "@/lib/game/storage";
import type { RoundResult } from "@/lib/game/types";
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
import { TIERS } from "@/lib/game/tiers";

export function HomeScreen() {
  const [dailyDone, setDailyDone] = useState(false);
  const [todayKey, setTodayKey] = useState("");
  const [last, setLast] = useState<RoundResult | null>(null);

  useEffect(() => {
    const key = dateKeyFor();
    setTodayKey(key);
    setDailyDone(!!loadDailyResult(key));
    setLast(loadLastResult());
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-8 pb-12">
      <header className="text-center">
        <p className="text-sky-600 dark:text-sky-400 text-sm font-medium tracking-wide uppercase">
          Inverted rarity · surfacing theme
        </p>
        <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight">
          {GAME_TITLE}
        </h1>
        <p className="text-muted-foreground mt-3 text-pretty text-sm leading-relaxed">
          {GAME_TAGLINE}
        </p>
      </header>

      <Card className="border-sky-200/60 bg-gradient-to-b from-sky-50/80 to-background dark:border-sky-900/40 dark:from-sky-950/30">
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            Today&apos;s ascent
            <Badge variant={dailyDone ? "secondary" : "default"}>
              {dailyDone ? "Completed" : "7 prompts"}
            </Badge>
          </CardTitle>
          <CardDescription>
            One daily round · altitude = score × 10m. Summit milestone at 700m.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {dailyDone ? (
            <>
              <p className="text-muted-foreground text-sm">
                You already rode today&apos;s wave ({todayKey}). Come back
                tomorrow or warm up in practice.
              </p>
              <Link
                href={`/results?mode=daily&date=${todayKey}`}
                className={cn(
                  buttonVariants({ variant: "secondary" }),
                  "w-full"
                )}
              >
                View today&apos;s results
              </Link>
            </>
          ) : (
            <Link
              href="/play?mode=daily"
              className={cn(buttonVariants({ size: "lg" }), "h-11 w-full")}
            >
              Start daily ascent
            </Link>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Practice waves</CardTitle>
          <CardDescription>
            Unlimited random sets — same scoring, no daily lock.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/play?mode=practice"
            className={cn(buttonVariants({ variant: "outline" }), "w-full")}
          >
            Play practice
          </Link>
        </CardContent>
      </Card>

      <section className="rounded-xl border bg-muted/30 p-4">
        <h2 className="text-sm font-semibold">Scoring ladder (high → low)</h2>
        <ul className="mt-3 space-y-2">
          {Object.values(TIERS)
            .filter((t) => t.id !== "sunk")
            .map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between text-sm"
              >
                <span>
                  {t.emoji} {t.label}
                </span>
                <span className="font-mono text-muted-foreground">
                  {t.points}
                </span>
              </li>
            ))}
        </ul>
      </section>

      {last && (
        <p className="text-muted-foreground text-center text-xs">
          Last round: {last.totalScore} pts ·{" "}
          <Link href="/results" className="underline underline-offset-2">
            results
          </Link>
        </p>
      )}
    </main>
  );
}