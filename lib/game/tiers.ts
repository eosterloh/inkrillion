export type TierId =
  | "sun-deck"
  | "crowd-surf"
  | "high-tide"
  | "ripple"
  | "driftwood"
  | "bathysphere"
  | "sunk";

export interface Tier {
  id: TierId;
  label: string;
  points: number;
  emoji: string;
  blurb: string;
}

/** Inverted ladder: obvious crowd answers score highest (Family Feud style). */
export const TIERS: Record<TierId, Tier> = {
  "sun-deck": {
    id: "sun-deck",
    label: "Sun Deck",
    points: 100,
    emoji: "🏖️",
    blurb: "Everybody said it — classic crowd wisdom.",
  },
  "crowd-surf": {
    id: "crowd-surf",
    label: "Crowd Surf",
    points: 85,
    emoji: "🌊",
    blurb: "Still riding the mainstream wave.",
  },
  "high-tide": {
    id: "high-tide",
    label: "High Tide",
    points: 60,
    emoji: "🌀",
    blurb: "Popular pick, plenty of company.",
  },
  ripple: {
    id: "ripple",
    label: "Ripple",
    points: 30,
    emoji: "💧",
    blurb: "Valid, but not what the room guessed.",
  },
  driftwood: {
    id: "driftwood",
    label: "Driftwood",
    points: 15,
    emoji: "🪵",
    blurb: "Getting niche — you surf alone.",
  },
  bathysphere: {
    id: "bathysphere",
    label: "Bathysphere",
    points: 10,
    emoji: "🔮",
    blurb: "Too clever — almost nobody agrees.",
  },
  sunk: {
    id: "sunk",
    label: "Sunk",
    points: 0,
    emoji: "⚓",
    blurb: "Invalid or off-topic — no points.",
  },
};

/** Same convention as Krillion: metres = score × 10; 700m is the summit. */
export const SUMMIT_ALTITUDE = 700;
export const SUMMIT_SCORE = SUMMIT_ALTITUDE / 10;
export const PROMPTS_PER_ROUND = 7;

export function altitudeFromScore(score: number): number {
  return score * 10;
}

export function tierFromBankGrade(grade: number): TierId {
  if (grade >= 6) return "sun-deck";
  if (grade >= 5) return "crowd-surf";
  if (grade >= 4) return "high-tide";
  if (grade >= 3) return "ripple";
  if (grade >= 2) return "driftwood";
  if (grade >= 1) return "bathysphere";
  return "sunk";
}

export function shareEmojiForTier(id: TierId): string {
  return TIERS[id].emoji;
}