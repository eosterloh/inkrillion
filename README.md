# Crowd Swell

A daily word game inspired by Krillion, with **inverted scoring**: obvious, mainstream answers earn the most points (Family Feud style). Instead of diving into the deep, you **surface toward the summit** — 700m altitude when your round score hits 70+.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:43123](http://localhost:43123).

## How to play

- **Daily ascent** — One round per calendar day, seven prompts. Everyone gets the same prompts for a given date.
- **Practice waves** — Unlimited random rounds for warmup.
- Type one answer per prompt. Typos and simple plurals are fuzzy-matched against hand-built answer banks.
- **Scoring ladder** (high → low): Sun Deck 100, Crowd Surf 85, High Tide 60, Ripple 30, Driftwood 15, Bathysphere 10, Sunk 0 (invalid).
- **Altitude** = round score × 10 metres. Reach **700m** when your score is **70+** (summit).

## Offline-first

35 prompts with graded answer banks run fully offline. Unknown answers that look valid default to **Ripple (30)** until matched.

## Optional LLM judge

Set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`, default `gpt-4o-mini`) to let unseen answers be validated and graded for commonness. Verdicts are cached under `.data/judge-cache.json` so repeat answers score consistently. Without a key, the game still plays using banks + fallback scoring.

```bash
export OPENAI_API_KEY=sk-...
npm run dev
```

## Tech

- Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui
- Client state in `localStorage`; judge API route on Node runtime

## Project layout

- `lib/game/prompts.ts` — prompt banks
- `lib/game/normalize.ts` — fuzzy matching
- `app/api/judge/route.ts` — bank match, cache, optional OpenAI
- `components/game/*` — UI flows