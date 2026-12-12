import { describe, expect, it } from "vitest";
import { fuzzyEquals, looksLikeValidGuess, normalizeForMatch } from "@/lib/game/normalize";
import { matchBankEntry } from "@/lib/game/match-bank";
import { PROMPT_BY_ID } from "@/lib/game/prompts";

describe("looksLikeValidGuess", () => {
  it.each(["Rottweiler", "the moon", "Schnauzer", "rhythm", "ice cream", "Pug", "UK", "7 Up", "strawberry"])(
    "accepts real answers: %s",
    (a) => expect(looksLikeValidGuess(a)).toBe(true),
  );
  it.each(["zxqvbn", "asdfgh", "qwrtpsdf", "aaaaaa", "x", "12345", "!!!!", "a".repeat(80)])(
    "rejects gibberish: %s",
    (a) => expect(looksLikeValidGuess(a)).toBe(false),
  );
});

describe("fuzzy matching", () => {
  it("matches plurals and small typos", () => {
    expect(normalizeForMatch("Puppies")).toBe("puppy");
    expect(fuzzyEquals("Labradr", "Labrador")).toBe(true);
    expect(fuzzyEquals("cheddar", "gouda")).toBe(false);
  });
  it("finds bank entries through aliases", () => {
    const prompt = PROMPT_BY_ID.get("dog-breed")!;
    expect(matchBankEntry("lab", prompt)?.text).toBe("Labrador");
    expect(matchBankEntry("goldens", prompt)?.text).toBe("Golden Retriever");
    expect(matchBankEntry("zebra", prompt)).toBeNull();
  });
});
