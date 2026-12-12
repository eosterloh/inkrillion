"use client";

import { useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { dateKeyFor, dailyPrompts, practicePrompts } from "@/lib/game/daily";
import { scoreFromBank, fallbackScore } from "@/lib/game/score-client";
import {
  clearDailyProgress,
  loadDailyProgress,
  loadDailyResult,
  saveDailyProgress,
  saveDailyResult,
  savePracticeResult,
} from "@/lib/game/storage";
import type { Prompt, RoundResult, ScoredAnswer } from "@/lib/game/types";
import { PROMPTS_PER_ROUND } from "@/lib/game/tiers";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TierReveal } from "./tier-reveal";
import { AltitudeMeter } from "./altitude-meter";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
export function PlayRound() {
  const router = useRouter();
  const params = useSearchParams();
  const mode = params.get("mode") === "practice" ? "practice" : "daily";
  // This component only renders on the client (useSearchParams under
  // Suspense in a static page), so lazy state can read localStorage directly.
  const [dateKey] = useState(() => dateKeyFor());
  const [prompts] = useState<Prompt[]>(() =>
    mode === "daily" ? dailyPrompts(dateKey) : practicePrompts()
  );
  const [resumed] = useState<ScoredAnswer[]>(() =>
    mode === "daily" ? loadDailyProgress(dateKey).slice(0, PROMPTS_PER_ROUND - 1) : []
  );

  const [index, setIndex] = useState(resumed.length);
  const [input, setInput] = useState("");
  const [runningScore, setRunningScore] = useState(() =>
    resumed.reduce((sum, a) => sum + a.points, 0)
  );
  const [answers, setAnswers] = useState<ScoredAnswer[]>(resumed);
  const [lastReveal, setLastReveal] = useState<ScoredAnswer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [blocked] = useState<string | null>(() =>
    mode === "daily" && loadDailyResult(dateKey) ? dateKey : null
  );

  const current = prompts?.[index];
  const progressPct = (index / PROMPTS_PER_ROUND) * 100;

  const submit = useCallback(async () => {
    if (!prompts || !current || !input.trim() || submitting) return;
    setSubmitting(true);
    let scored = scoreFromBank(input, current);
    if (!scored) {
      try {
        const res = await fetch("/api/judge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ promptId: current.id, answer: input }),
        });
        scored = res.ok
          ? ((await res.json()) as ScoredAnswer)
          : fallbackScore(input);
      } catch {
        scored = fallbackScore(input);
      }
    }
    const nextAnswers = [...answers, scored];
    const nextScore = runningScore + scored.points;
    setAnswers(nextAnswers);
    setRunningScore(nextScore);
    setLastReveal(scored);
    setInput("");
    setSubmitting(false);
    if (mode === "daily") saveDailyProgress(dateKey, nextAnswers);

    if (index + 1 >= PROMPTS_PER_ROUND) {
      const result: RoundResult = {
        mode,
        dateKey: mode === "daily" ? dateKey : undefined,
        prompts: prompts.map((p) => ({ id: p.id, text: p.text })),
        answers: nextAnswers,
        totalScore: nextScore,
        completedAt: new Date().toISOString(),
      };
      if (mode === "daily") {
        saveDailyResult(dateKey, result);
        clearDailyProgress(dateKey);
      }
      else savePracticeResult(result);
      sessionStorage.setItem("crowd-swell-result", JSON.stringify(result));
      router.push("/results");
    } else {
      setTimeout(() => {
        setLastReveal(null);
        setIndex((i) => i + 1);
      }, 1400);
    }
  }, [
    answers,
    current,
    dateKey,
    index,
    input,
    mode,
    prompts,
    router,
    runningScore,
    submitting,
  ]);

  if (blocked) {
    return (
      <main className="mx-auto flex max-w-lg flex-1 flex-col justify-center gap-4 px-4 py-12 text-center">
        <h1 className="text-xl font-semibold">Daily ascent complete</h1>
        <p className="text-muted-foreground text-sm">
          You already finished {blocked}.
        </p>
        <Link
          href={`/results?mode=daily&date=${blocked}`}
          className={buttonVariants()}
        >
          View results
        </Link>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Home
        </Link>
      </main>
    );
  }

  if (!prompts || !current) {
    return (
      <main className="flex flex-1 items-center justify-center p-8">
        <p className="text-muted-foreground text-sm">Loading prompts…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-6 pb-12">
      <div className="flex items-center justify-between gap-2 text-sm">
        <Link
          href="/"
          className="text-muted-foreground hover:text-foreground underline-offset-2 hover:underline"
        >
          ← Home
        </Link>
        <span className="font-mono text-muted-foreground">
          {mode === "daily" ? "Daily" : "Practice"} · {index + 1}/
          {PROMPTS_PER_ROUND}
        </span>
      </div>

      <Progress value={progressPct} className="h-1.5" />
      <AltitudeMeter score={runningScore} />

      <div className="flex flex-1 flex-col justify-center gap-6">
        <div>
          <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
            Prompt
          </p>
          <h1 className="mt-2 text-2xl font-semibold leading-snug text-pretty">
            {current.text}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Think mainstream — obvious beats clever here.
          </p>
        </div>

        {lastReveal ? (
          <TierReveal
            tierId={lastReveal.tierId}
            points={lastReveal.points}
            matched={lastReveal.matched}
          />
        ) : (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <Input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your crowd-pleaser…"
              disabled={submitting}
              className="h-12 text-base"
              autoComplete="off"
              enterKeyHint="go"
            />
            <Button
              type="submit"
              size="lg"
              disabled={!input.trim() || submitting}
            >
              {submitting ? "Judging…" : "Submit answer"}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}