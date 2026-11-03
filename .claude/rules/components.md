---
paths:
  - "src/**"
---

## Frontend conventions

- Components live in `src/components/<kebab-name>/<kebab-name>.tsx`, default-exported arrow
  components with a `<Name>Props` type. Mark `"use client"` only where state/effects are used.
- Import from `src` via the `@/` alias (e.g. `@/libs/apiClient`). All HTTP goes through
  `apiClient` — don't call `fetch`/`axios` with hardcoded URLs.
- Response types must mirror `../song-guesser-api/docs/api-contract.md` exactly (snake_case
  fields as sent). Map to camelCase UI types in one place if needed, not ad hoc.
- Game state model: **layout** (from `/game/start`, immutable) is kept separate from **state**
  (per-word `closestGuess`, best `similarity`, `guessIsCorrect`), keyed by the API's `token_id`.
  On each guess keep the max similarity per token — the API doesn't deduplicate. Rendering is
  derived from layout + state, never stored.
- Game **config** (song id + `Difficulty` thresholds) is chosen in `game-setup` and fixed for
  the whole game: every guess sends the same thresholds. Changing either means a new game,
  which resets state.
- Rendering tokens: formatting tokens render their content verbatim; spaces are _not_ sent, so
  insert one between two adjacent word tokens. Lyrics use `font-mono` and `pre-wrap` so
  blanks, guesses and reveals keep the same width (no layout shift on hover/fill).
- Never render or log hidden lyric text the API didn't reveal.
- Styling: Tailwind utility classes (v4); `globals.css` holds only base/theme styles.
