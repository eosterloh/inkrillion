import { fuzzyEquals, normalizeForMatch } from "./normalize";
import type { BankEntry, Prompt } from "./types";

export function matchBankEntry(
  raw: string,
  prompt: Prompt
): BankEntry | null {
  for (const entry of prompt.bank) {
    const candidates = [entry.text, ...(entry.aliases ?? [])];
    for (const c of candidates) {
      if (fuzzyEquals(raw, c)) return entry;
    }
  }
  return null;
}

export function cacheKey(promptId: string, raw: string): string {
  return `${promptId}::${normalizeForMatch(raw)}`;
}