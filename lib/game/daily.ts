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

export function dateKeyFor(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function dailyPromptIds(dateKey?: string): string[] {
  const key = dateKey ?? dateKeyFor();
  const rng = mulberry32(hashString(key));
  const ids = ALL_PROMPTS.map((p) => p.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, PROMPTS_PER_ROUND);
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