# Crowd Swell

A daily word game inspired by Krillion, with **inverted scoring**: obvious, mainstream answers earn the most points (Family Feud style). Instead of diving into the deep, you **surface toward the summit** — 700m altitude when your round score hits 70+.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:43123](http://localhost:43123).

## How to play

- **Daily ascent** — One round per local calendar day, seven prompts. Everyone gets the same prompts for a given date, and prompts rotate without repeats (35 prompts = a 5-day cycle). Refreshing mid-round resumes where you left off.
- **Practice waves** — Unlimited random rounds for warmup.
- Type one answer per prompt. Typos and simple plurals are fuzzy-matched against hand-built answer banks.
- **Scoring ladder** (high → low): Sun Deck 100, Crowd Surf 85, High Tide 60, Ripple 30, Driftwood 15, Bathysphere 10, Sunk 0 (invalid).
- **Altitude** = round score × 10 metres. Reach **700m** when your score is **70+** (summit).

## Offline-first

35 prompts with graded answer banks run fully offline. Gibberish ("zxqvbn") is sunk by a cheap heuristic. Unknown answers that look valid default to **Ripple (30)** when no judge is available (not cached, so a judge can grade them later).

## LLM judge

Off-bank answers are validated and graded for commonness by an LLM, cached per prompt + normalized answer.

- **On Vercel:** uses [Vercel AI Gateway](https://vercel.com/docs/ai-gateway) with the deployment's OIDC token. No secret to configure; AI Gateway just has to be enabled on the team.
- **Local:** set `AI_GATEWAY_API_KEY` (or `vercel env pull`), or fall back to `OPENAI_API_KEY` (+ optional `OPENAI_MODEL`, default `gpt-4o-mini`).
- `JUDGE_MODEL` overrides the Gateway model (default `google/gemini-2.5-flash-lite`). `JUDGE_DISABLED=1` turns the judge off.
- The judge route has a best-effort per-IP limit (40/min per instance) and caps answers at 60 characters.

## Development

```bash
npm test          # vitest: daily rotation, matching, judge, API route
npm run lint
npm run typecheck
npm run build
```

## Tech

- Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui
- Client state in `localStorage`; judge API route on Node runtime

## Project layout

- `lib/game/prompts.ts` — prompt banks
- `lib/game/normalize.ts` — fuzzy matching
- `app/api/judge/route.ts` — bank match, cache, optional OpenAI
- `components/game/*` — UI flows