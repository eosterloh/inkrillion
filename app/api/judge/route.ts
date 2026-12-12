import { NextResponse } from "next/server";
import { matchBankEntry, cacheKey } from "@/lib/game/match-bank";
import { PROMPT_BY_ID } from "@/lib/game/prompts";
import { getCachedVerdict, setCachedVerdict } from "@/lib/game/judge-cache";
import { judgeBackend, llmJudge } from "@/lib/game/judge";
import { looksLikeValidGuess, MAX_ANSWER_LENGTH } from "@/lib/game/normalize";
import { allowRequest, clientIp } from "@/lib/game/rate-limit";
import { tierFromBankGrade, TIERS, type TierId } from "@/lib/game/tiers";
import type { ScoredAnswer } from "@/lib/game/types";

function toScored(
  raw: string,
  tierId: TierId,
  source: ScoredAnswer["source"],
  matched: string | null,
): ScoredAnswer {
  return { raw, matched, tierId, points: TIERS[tierId].points, source };
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const { promptId, answer } = (body ?? {}) as { promptId?: unknown; answer?: unknown };
  if (typeof promptId !== "string" || typeof answer !== "string") {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const prompt = PROMPT_BY_ID.get(promptId);
  if (!prompt) {
    return NextResponse.json({ error: "unknown_prompt" }, { status: 404 });
  }
  const raw = answer.trim().slice(0, MAX_ANSWER_LENGTH);

  const bankHit = matchBankEntry(raw, prompt);
  if (bankHit) {
    return NextResponse.json(
      toScored(raw, tierFromBankGrade(bankHit.grade), "bank", bankHit.text),
    );
  }

  if (!looksLikeValidGuess(raw)) {
    return NextResponse.json(toScored(raw, "sunk", "fallback", null));
  }

  const key = cacheKey(promptId, raw);
  const cached = getCachedVerdict(key);
  if (cached) {
    if (!cached.valid || cached.grade <= 0) {
      return NextResponse.json(toScored(raw, "sunk", "cache", null));
    }
    return NextResponse.json(
      toScored(raw, tierFromBankGrade(cached.grade), "cache", cached.canonical ?? null),
    );
  }

  const backend = judgeBackend();
  if (backend.kind !== "none" && allowRequest(clientIp(req))) {
    try {
      const verdict = await llmJudge(prompt.text, raw, backend);
      setCachedVerdict(key, verdict);
      if (!verdict.valid) {
        return NextResponse.json(toScored(raw, "sunk", "llm", null));
      }
      return NextResponse.json(toScored(raw, tierFromBankGrade(verdict.grade), "llm", null));
    } catch (error) {
      console.warn("judge failed, using fallback", error instanceof Error ? error.message : error);
    }
  }

  // Not cached on purpose: a later judge call should get a chance to grade it.
  return NextResponse.json(toScored(raw, "ripple", "fallback", null));
}
