const PUNCTUATION = /[''`.]/g;

export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(PUNCTUATION, "")
    .replace(/\s+/g, " ");
}

/** Singular-ish form for loose plural matching. */
export function singularize(word: string): string {
  if (word.length < 3) return word;
  if (word.endsWith("ies") && word.length > 4) {
    return word.slice(0, -3) + "y";
  }
  if (word.endsWith("ves") && word.length > 4) {
    return word.slice(0, -3) + "f";
  }
  if (word.endsWith("oes")) return word.slice(0, -2);
  if (word.endsWith("ses") || word.endsWith("xes") || word.endsWith("zes")) {
    return word.slice(0, -2);
  }
  if (word.endsWith("s") && !word.endsWith("ss")) {
    return word.slice(0, -1);
  }
  return word;
}

export function normalizeForMatch(raw: string): string {
  const n = normalizeAnswer(raw);
  return n
    .split(" ")
    .map((w) => singularize(w))
    .join(" ");
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const row = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) row[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return row[n];
}

export function fuzzyEquals(a: string, b: string): boolean {
  const na = normalizeForMatch(a);
  const nb = normalizeForMatch(b);
  if (na === nb) return true;
  const maxLen = Math.max(na.length, nb.length);
  if (maxLen < 3) return false;
  const limit = maxLen <= 5 ? 1 : maxLen <= 8 ? 1 : 2;
  return levenshtein(na, nb) <= limit;
}

export const MAX_ANSWER_LENGTH = 60;

/**
 * Cheap gibberish filter used before (or instead of) the LLM judge. Rejects
 * keyboard mashes like "zxqvbn" or "asdfgh" that used to score 30 points.
 */
export function looksLikeValidGuess(raw: string): boolean {
  if (typeof raw !== "string") return false;
  const n = normalizeAnswer(raw);
  if (n.length < 2 || n.length > MAX_ANSWER_LENGTH) return false;
  if (!/[a-z]/.test(n)) return false;
  const compact = n.replace(/\s/g, "");
  const letters = (compact.match(/[a-z]/g) ?? []).length;
  if (letters / compact.length < 0.6) return false;
  for (const word of n.split(" ")) {
    const w = word.replace(/[^a-z]/g, "");
    if (w.length < 4) continue;
    // Every real English word of 4+ letters has a vowel (y counts).
    if (!/[aeiouy]/.test(w)) return false;
    // Five consonants in a row is basically never a real answer.
    if (/[^aeiouy]{5,}/.test(w)) return false;
    // Same letter 3+ times in a row ("aaaa", "zzzz").
    if (/(.)\1\1/.test(w)) return false;
  }
  return true;
}
