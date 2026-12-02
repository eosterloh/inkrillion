import type { TierId } from "./tiers";

export interface BankEntry {
  /** Display canonical form */
  text: string;
  /** 1 = obscure valid … 6 = crowd favorite */
  grade: number;
  aliases?: string[];
}

export interface Prompt {
  id: string;
  text: string;
  bank: BankEntry[];
}

export interface ScoredAnswer {
  raw: string;
  matched: string | null;
  tierId: TierId;
  points: number;
  source: "bank" | "cache" | "llm" | "fallback";
}

export interface RoundResult {
  mode: "daily" | "practice";
  dateKey?: string;
  prompts: { id: string; text: string }[];
  answers: ScoredAnswer[];
  totalScore: number;
  completedAt: string;
}