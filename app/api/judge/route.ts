import { NextResponse } from "next/server";
import { matchBankEntry, cacheKey } from "@/lib/game/match-bank";
import { PROMPT_BY_ID } from "@/lib/game/prompts";
import { getCachedVerdict, setCachedVerdict } from "@/lib/game/judge-cache";
import { looksLikeValidGuess } from "@/lib/game/normalize";
import { tierFromBankGrade, TIERS } from "@/lib/game/tiers";
import type { ScoredAnswer } from "@/lib/game/types";

interface JudgeBody {
  promptId: string;
  answer: string;
}

async function llmJudge(
  promptText: string,
  answer: string
): Promise<{ valid: boolean; grade: number }> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("no_key");
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      temperature: 0.2,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "crowd_swell_verdict",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              valid: { type: "boolean" },
              grade: {
                type: "integer",
                description:
                  "1=obscure niche … 6=everyone would say it. 0 if invalid.",
                minimum: 0,
                maximum: 6,
              },
            },
            required: ["valid", "grade"],
          },
        },
      },
      messages: [
        {
          role: "system",
          content:
            "You judge answers for a Family-Feud-style word game. Higher grade = MORE COMMON answers that survey crowds would give. Invalid off-topic answers: valid=false, grade=0.",
        },
        {
          role: "user",
          content: `Prompt: "${promptText}"\nAnswer: "${answer}"\nRate commonness 1-6 if valid.`,
        },
      ],
    }),
  });
  if (!res.ok) throw new Error(`openai_${res.status}`);
  const data = (await res.json()) as {
    choices: { message: { content: string } }[];
  };
  const parsed = JSON.parse(data.choices[0].message.content) as {
    valid: boolean;
    grade: number;
  };
  return parsed;
}

function toScored(
  raw: string,
  tierId: ReturnType<typeof tierFromBankGrade> | "sunk",
  source: ScoredAnswer["source"],
  matched: string | null
): ScoredAnswer {
  const id = tierId === "sunk" ? "sunk" : tierId;
  return {
    raw,
    matched,
    tierId: id,
    points: TIERS[id].points,
    source,
  };
}

export async function POST(req: Request) {
  let body: JudgeBody;
  try {
    body = (await req.json()) as JudgeBody;
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const { promptId, answer } = body;
  const prompt = PROMPT_BY_ID.get(promptId);
  if (!prompt) {
    return NextResponse.json({ error: "unknown_prompt" }, { status: 404 });
  }

  const bankHit = matchBankEntry(answer, prompt);
  if (bankHit) {
    const tierId = tierFromBankGrade(bankHit.grade);
    return NextResponse.json(
      toScored(answer, tierId, "bank", bankHit.text)
    );
  }

  const key = cacheKey(promptId, answer);
  const cached = getCachedVerdict(key);
  if (cached) {
    if (!cached.valid || cached.grade <= 0) {
      return NextResponse.json(toScored(answer, "sunk", "cache", null));
    }
    const tierId = tierFromBankGrade(cached.grade);
    return NextResponse.json(
      toScored(answer, tierId, "cache", cached.canonical ?? null)
    );
  }

  if (!looksLikeValidGuess(answer)) {
    setCachedVerdict(key, { valid: false, grade: 0 });
    return NextResponse.json(toScored(answer, "sunk", "fallback", null));
  }

  if (process.env.OPENAI_API_KEY) {
    try {
      const verdict = await llmJudge(prompt.text, answer);
      setCachedVerdict(key, {
        valid: verdict.valid && verdict.grade > 0,
        grade: verdict.valid ? verdict.grade : 0,
      });
      if (!verdict.valid || verdict.grade <= 0) {
        return NextResponse.json(toScored(answer, "sunk", "llm", null));
      }
      const tierId = tierFromBankGrade(verdict.grade);
      return NextResponse.json(toScored(answer, tierId, "llm", null));
    } catch {
      /* fall through */
    }
  }

  const fallback = toScored(answer, "ripple", "fallback", null);
  setCachedVerdict(key, { valid: true, grade: 3 });
  return NextResponse.json(fallback);
}