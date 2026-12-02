import { dateKeyFor } from "./daily";
import {
  altitudeFromScore,
  shareEmojiForTier,
  SUMMIT_SCORE,
} from "./tiers";
import type { RoundResult } from "./types";

export function buildShareText(result: RoundResult): string {
  const emojis = result.answers.map((a) => shareEmojiForTier(a.tierId)).join("");
  const alt = altitudeFromScore(result.totalScore);
  const mode =
    result.mode === "daily"
      ? `Daily ${result.dateKey ?? dateKeyFor()}`
      : "Practice";
  const summit = result.totalScore >= SUMMIT_SCORE ? " — SUMMIT!" : "";
  return `${mode} · Crowd Swell\n${emojis}\nScore ${result.totalScore} · Altitude ${alt}m${summit}`;
}