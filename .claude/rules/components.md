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
- Game state model: only the **layout** (from `/game/start`, immutable), the **guesses** in order, and their
  **responses** by guess are stored. A resumed guess may have no response yet, so go through `inOrder`, never the order they arrived. The board (per-word `closestGuess`, best `similarity`,
  `guessIsCorrect`, `foundBy`, keyed by the API's `token_id`) is replayed from them by
  `replayGuesses` (`src/libs/guessResults.ts`), keeping the max similarity per token, as the API
  doesn't deduplicate.
- What a guess counts for is what it accounts for on the board **now** (`getGuessEffect`): the
  words it revealed, the hints it still holds, and the ones "already found" by an earlier guess. The
  summary, the past guesses and the marks on words all use it, so counts and marks match.
- Game **config** (song id + `Difficulty` thresholds) lives in the URL
  (`/game/<id>?<thresholds>`), built and parsed only via `src/libs/gameConfig.ts`. It's fixed
  for the whole game: every guess sends the same thresholds. A different config is a new URL,
  and `GameArea` is keyed by it, so state resets.
- Guessing: `parseGuess` (`src/libs/guess.ts`) turns typed text into pieces (`can't` →
  `can`, `'t`), or `empty` (ignored) / `invalid` (a message, nothing sent); one request per new piece, sent together. A guess counts only if every piece
  succeeds; past guesses record the pieces sent, and each counts as a guess. Repeating a guess
  sends nothing and shows its summary and marks again.
- Rendering tokens: formatting tokens render their content verbatim; spaces are _not_ sent, so
  insert one between two adjacent word tokens. `splitIntoLines` (`src/libs/tokenLines.ts`) does that
  and splits the song's lines, spaced further apart than the rows of a wrapped line. Lyrics use `font-mono` and `pre-wrap` so
  blanks, guesses and reveals keep the same width (no layout shift on hover/fill).
- API errors are `{detail, code}`; show them via `describeFailedPiece` (`src/libs/apiErrors.ts`),
  never by parsing `detail`. Loading states use the shared `Loading` component, or
  `Spinner` beside text. Icons (`src/components/icons/`) and `Spinner` size with the text around them.
- Never render or log hidden lyric text the API didn't reveal.
- Styling: Tailwind utility classes (v4); `globals.css` holds only base/theme styles.
- Text and number entry use `TextInput` / `NumberSlider`, not a bare `<input>`. One choice out of a few
  uses `RadioButtons`, or `ColourDots` for a colour, inside a `<fieldset>` with a `<legend>`.
- Colours: semantic tokens only (`bg-bg`, `bg-surface`, `bg-surface-raised`, `border-border`,
  `text-muted`, `text-accent`, `bg-accent` + `text-accent-contrast`, `success` / `warning` /
  `danger`). No hex, no `[#…]`, no palette steps; Tailwind's default palette is switched off.
  The colours a player picks (`--far-*`, `--close-*`) are set per word, only through `closenessColour.ts` and
  `marks.ts`. A new one goes in `COLOURS` (`displaySettings.ts`) and needs both tokens in every theme block.
  New roles get a semantic token with a light and a dark value (keep both dark blocks in
  `globals.css` identical), then `npm run check:contrast`.
