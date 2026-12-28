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
- Game **config** (song id + `Difficulty` thresholds) lives in the URL
  (`/game/<id>?<thresholds>`), built and parsed only via `src/libs/gameConfig.ts`. It's fixed
  for the whole game: every guess sends the same thresholds. A different config is a new URL,
  and `GameArea` is keyed by it, so state resets.
- Guessing: `parseGuess` (`src/libs/guess.ts`) turns typed text into pieces (`can't` →
  `can`, `'t`), or `empty` (ignored) / `invalid` (a message, nothing sent); one request per new piece, sent together. A guess counts only if every piece
  succeeds; past guesses record the pieces sent, and each counts as a guess. Results are
  applied by the pure `applyGuess` (`src/libs/guessResults.ts`), which also returns what the
  guess changed (`GuessSummary`, token ids) for the last-guess summary.
- Rendering tokens: formatting tokens render their content verbatim; spaces are _not_ sent, so
  insert one between two adjacent word tokens. Lyrics use `font-mono` and `pre-wrap` so
  blanks, guesses and reveals keep the same width (no layout shift on hover/fill).
- API errors are `{detail, code}`; show them via `describeFailedPiece` (`src/libs/apiErrors.ts`),
  never by parsing `detail`. Loading states use the shared `Loading` component, or
  `Spinner` beside text. Icons (`src/components/icons/`) and `Spinner` size with the text around them.
- Never render or log hidden lyric text the API didn't reveal.
- Styling: Tailwind utility classes (v4); `globals.css` holds only base/theme styles.
- Text and number entry use `TextInput` / `NumberSlider`, not a bare `<input>`.
- Colours: semantic tokens only (`bg-bg`, `bg-surface`, `bg-surface-raised`, `border-border`,
  `text-muted`, `text-accent`, `bg-accent` + `text-accent-contrast`, `success` / `warning` /
  `danger`). No hex, no `[#…]`, no palette steps; Tailwind's default palette is switched off.
  New roles get a semantic token with a light and a dark value (keep both dark blocks in
  `globals.css` identical), then `npm run check:contrast`.
