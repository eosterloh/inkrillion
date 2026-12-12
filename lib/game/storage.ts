import type { RoundResult, ScoredAnswer } from "./types";

const DAILY_PREFIX = "crowd-swell-daily-";
const LAST_RESULT = "crowd-swell-last-result";

export function dailyStorageKey(dateKey: string): string {
  return `${DAILY_PREFIX}${dateKey}`;
}

export function loadDailyResult(dateKey: string): RoundResult | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(dailyStorageKey(dateKey));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as RoundResult;
  } catch {
    return null;
  }
}

export function saveDailyResult(dateKey: string, result: RoundResult) {
  localStorage.setItem(dailyStorageKey(dateKey), JSON.stringify(result));
  localStorage.setItem(LAST_RESULT, JSON.stringify(result));
}

export function loadLastResult(): RoundResult | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(LAST_RESULT);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as RoundResult;
  } catch {
    return null;
  }
}

export function savePracticeResult(result: RoundResult) {
  localStorage.setItem(LAST_RESULT, JSON.stringify(result));
}
const PROGRESS_PREFIX = "crowd-swell-progress-";

/** In-progress daily answers, so a refresh resumes instead of re-rolling. */
export function loadDailyProgress(dateKey: string): ScoredAnswer[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(`${PROGRESS_PREFIX}${dateKey}`);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as ScoredAnswer[]) : [];
  } catch {
    return [];
  }
}

export function saveDailyProgress(dateKey: string, answers: ScoredAnswer[]) {
  localStorage.setItem(`${PROGRESS_PREFIX}${dateKey}`, JSON.stringify(answers));
}

export function clearDailyProgress(dateKey: string) {
  localStorage.removeItem(`${PROGRESS_PREFIX}${dateKey}`);
}
