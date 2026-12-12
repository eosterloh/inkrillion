import { describe, expect, it } from "vitest";
import { dailyPromptIds, dateKeyFor, dayNumber } from "@/lib/game/daily";
import { ALL_PROMPTS, PROMPT_BY_ID } from "@/lib/game/prompts";
import { PROMPTS_PER_ROUND } from "@/lib/game/tiers";

function addDays(key: string, n: number): string {
  const [y, m, day] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1, day + n));
  return d.toISOString().slice(0, 10);
}

describe("dateKeyFor", () => {
  it("uses the local calendar date, not UTC", () => {
    // 11pm local on Dec 11 must still be Dec 11 whatever the UTC date is.
    expect(dateKeyFor(new Date(2026, 11, 11, 23, 30))).toBe("2026-12-11");
    expect(dateKeyFor(new Date(2026, 0, 1, 0, 5))).toBe("2026-01-01");
  });
});

describe("dailyPromptIds", () => {
  it("is deterministic and returns a full round of known prompts", () => {
    const a = dailyPromptIds("2026-12-11");
    expect(a).toEqual(dailyPromptIds("2026-12-11"));
    expect(a).toHaveLength(PROMPTS_PER_ROUND);
    expect(new Set(a).size).toBe(PROMPTS_PER_ROUND);
    for (const id of a) expect(PROMPT_BY_ID.has(id)).toBe(true);
  });

  it("never repeats a prompt within a rotation cycle", () => {
    const daysPerCycle = Math.floor(ALL_PROMPTS.length / PROMPTS_PER_ROUND);
    // Walk a year of days; every aligned cycle must use distinct prompts.
    const start = "2026-01-01";
    const startDay = dayNumber(start);
    const firstAligned = Math.ceil(startDay / daysPerCycle) * daysPerCycle - startDay;
    for (let c = 0; c < 60; c++) {
      const seen = new Set<string>();
      for (let d = 0; d < daysPerCycle; d++) {
        for (const id of dailyPromptIds(addDays(start, firstAligned + c * daysPerCycle + d))) {
          expect(seen.has(id)).toBe(false);
          seen.add(id);
        }
      }
    }
  });

  it("back-to-back days share far fewer prompts than an independent shuffle", () => {
    let overlap = 0;
    let key = "2026-03-01";
    for (let i = 0; i < 200; i++) {
      const next = addDays(key, 1);
      const today = new Set(dailyPromptIds(key));
      overlap += dailyPromptIds(next).filter((id) => today.has(id)).length;
      key = next;
    }
    // Independent shuffles average ~1.4 shared prompts/day (280 over 200 days);
    // only cycle boundaries can overlap now.
    expect(overlap).toBeLessThan(100);
  });

  it("handles pools that are not a multiple of the round size", () => {
    const pool = Array.from({ length: 23 }, (_, i) => `p${i}`);
    const ids = dailyPromptIds("2026-05-05", pool);
    expect(ids).toHaveLength(PROMPTS_PER_ROUND);
    expect(new Set(ids).size).toBe(PROMPTS_PER_ROUND);
  });
});
