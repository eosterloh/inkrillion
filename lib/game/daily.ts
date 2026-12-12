import { ALL_PROMPTS, PROMPT_BY_ID } from "./prompts";
import { PROMPTS_PER_ROUND } from "./tiers";
import type { Prompt } from "./types";

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], seed: string): T[] {
  const out = [...items];
  const rng = mulberry32(hashString(seed));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The player's *local* calendar date (YYYY-MM-DD). The daily round flips at
 * local midnight, not at UTC midnight (4pm the day before in California).
 */
export function dateKeyFor(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Whole days since 1970-01-01 for a YYYY-MM-DD key (timezone independent). */
export function dayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/**
 * Deterministic daily prompts with no repeats inside a rotation cycle.
 *
 * The prompt pool is shuffled once per cycle (seeded by the cycle number) and
 * consecutive days take consecutive slices, so with 35 prompts every prompt
 * shows up exactly once every 5 days instead of ~20% of prompts repeating on
 * back-to-back days under an independent per-day shuffle.
 */
export function dailyPromptIds(
  dateKey?: string,
  pool: string[] = ALL_PROMPTS.map((p) => p.id),
): string[] {
  const key = dateKey ?? dateKeyFor();
  const sorted = [...pool].sort();
  const daysPerCycle = Math.max(1, Math.floor(sorted.length / PROMPTS_PER_ROUND));
  const day = dayNumber(key);
  const cycle = Math.floor(day / daysPerCycle);
  const slot = ((day % daysPerCycle) + daysPerCycle) % daysPerCycle;
  const order = seededShuffle(sorted, `crowd-swell-cycle-${cycle}`);
  return order.slice(slot * PROMPTS_PER_ROUND, (slot + 1) * PROMPTS_PER_ROUND);
}

export function dailyPrompts(dateKey?: string): Prompt[] {
  return dailyPromptIds(dateKey).map((id) => PROMPT_BY_ID.get(id)!);
}

export function randomPracticePromptIds(): string[] {
  const ids = [...ALL_PROMPTS.map((p) => p.id)];
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, PROMPTS_PER_ROUND);
}

export function practicePrompts(): Prompt[] {
  return randomPracticePromptIds().map((id) => PROMPT_BY_ID.get(id)!);
}

export const GAME_TITLE = "Crowd Swell";
export const GAME_TAGLINE =
  "Ride the obvious answers upward — the crowd scores highest.";
