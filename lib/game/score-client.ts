import { matchBankEntry } from "./match-bank";
import { looksLikeValidGuess } from "./normalize";
import { TIERS, tierFromBankGrade } from "./tiers";
import type { Prompt, ScoredAnswer } from "./types";

export function scoreFromBank(raw: string, prompt: Prompt): ScoredAnswer | null {
  const hit = matchBankEntry(raw, prompt);
  if (!hit) return null;
  const tierId = tierFromBankGrade(hit.grade);
  return {
    raw,
    matched: hit.text,
    tierId,
    points: TIERS[tierId].points,
    source: "bank",
  };
}

export function fallbackScore(raw: string): ScoredAnswer {
  if (!looksLikeValidGuess(raw)) {
    return {
      raw,
      matched: null,
      tierId: "sunk",
      points: 0,
      source: "fallback",
    };
  }
  return {
    raw,
    matched: null,
    tierId: "ripple",
    points: TIERS.ripple.points,
    source: "fallback",
  };
}