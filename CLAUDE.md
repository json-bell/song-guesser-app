# Project instructions for Claude Code

## Project overview

Frontend for **Swiftle**, a Pedantle-style Taylor Swift lyric guessing game. Next.js 16 (App
Router) + React 19 + Tailwind v4, single page. It fetches a song's lyric layout (word lengths +
punctuation) from the backend, shows each hidden word as blanks, and for every guess keeps the
closest guess and best similarity per word — **all game state lives here**; the backend
(`../song-guesser-api`, separate repo) is stateless.

- Routes: `/` redirects to `/daily` (`daily/`: today's games to resume, and `game-setup/` asking only for the difficulty). Link to `/daily`, never `/`. `/new-game`, called "Practice"
  on screen, is the whole `game-setup/` form (song + difficulty; the song is picked or checked on submit). Both navigate
  to `/game/[songId]?<thresholds>` (`game-area/` loads the song and opens or creates the saved game, asking first with `resume-prompt/`; `game/` is
  one attempt: guessing, game state and saving). `/past-games` (`past-games/`) lists every saved game. The URL holds the whole game config; `src/libs/gameConfig.ts` builds and parses
  it. Difficulty presets live in `src/libs/difficulty.ts`: only the four thresholds are stored,
  and the preset's name is worked out from them. Other components: `hidden-tokens/` (renders title or lyric tokens; each word as a blank / hinted guess /
  reveal),
  `guess-input/` (with a pin that keeps it on screen, `src/libs/pinChoice.ts`, and a slot for `last-guess-summary/`), `past-guesses/` (both
  show their counts with `guess-counts/`), `loading/` (the one
  loading indicator, for every loading state) and `win-banner/` and `win-modal/` (shown once every title word is revealed; stats derived in
  `src/libs/gameStats.ts`). Hint text colours come from `src/libs/closenessColour.ts`
  (similarity → colour, spread over the game's hint → reveal thresholds). API response types: `src/libs/gameTypes.ts`.
- Every page has `site-header/` (app name + API status + `nav-links/`, which `nav-menu/` drops down from a burger on a phone + `settings-menu/`: the cog's Settings modal, for light or dark, hint
  colours, dimming and how words are marked, plus the guess box's pin; the display options and defaults are in `src/libs/displaySettings.ts`). It also
  holds the `tutorial/`, which opens on load until "Don't show this again" is ticked. Every modal uses `modal/`.
- **Saved games:** `src/libs/savedGames.ts` keeps one `localStorage` entry per attempt. A game's link opens the attempt with the
  newest `updatedAt`. Start always creates one, Resume continues one. A daily keeps its UTC day in `dailyDate` (`src/libs/daily.ts`). Only the guesses matter: `game/use-saved-guesses.ts` sends them again in one request and retries it if it fails. The shape and rules:
  the workspace's `docs/tickets/031-saved-games/README.md`. Changing the shape means a new `version`.
- Anything saved in the browser from a fixed set of values: declare it with `storedChoice(key, options,
default)` and use `const [value, setValue] = useStoredChoice(CHOICE)`. An unknown value counts as the default.
- Inputs: `text-input/` (styled, controlled, sized) and
  `number-slider/` (slider + number box, range-restricted). Colours are design tokens in `globals.css`; see
  `.claude/rules/components.md`.
- `src/components/api-status/`: a pill in the header, and a bar under it when the API is slow or
  failing. `useApiStatus` checks `/health/db` with SWR; never poll it (it keeps the free hosting
  awake).
- `src/libs/apiErrors.ts` turns a failed request into a message: a 4xx shows the API's
  `detail`; anything else `"x" couldn't be checked (<code>, <status>).`
- `src/libs/apiClient.ts`: axios instance, `baseURL = NEXT_PUBLIC_API_URL` (from `.env.local`,
  e.g. `http://localhost:8000`). The API only allows
  origins in its `CORS_ORIGINS` (default `http://localhost:3000`).

**API contract:** `../song-guesser-api/docs/api-contract.md` is the source of truth for
endpoints and response shapes — read it before touching fetch code or response types.

## Production

Live at <https://play-swiftle.vercel.app> (Vercel, free plan). Pushing `main` deploys it.
`vercel.json` sets the region (London) and `package.json` the Node version (24, as in CI).
`NEXT_PUBLIC_API_URL` is set in Vercel and baked in at build time, so changing it needs a redeploy.
Preview deploys can't call the live API: it only accepts the live address.

## Commands

These are the real, verified commands for this repo. Don't guess alternatives (npm only — there's
a `package-lock.json`). If a command below is wrong or missing, fix this section.

| Task      | Command                                                                  |
| --------- | ------------------------------------------------------------------------ |
| Dev       | `npm run dev` (http://localhost:3000) — user runs it; don't start it     |
| Lint      | `npm run lint -- --quiet`                                                |
| Typecheck | `npx tsc --noEmit --pretty false`                                        |
| Format    | `npm run format` (check only: `npm run format:check`)                    |
| Test      | `npm test` (Vitest: `src/libs` units, then whole pages in `tests/pages`) |
| Journeys  | `npm run test:journeys` (Playwright in Chrome; needs the dev server up)  |
| Contrast  | `npm run check:contrast` — after changing colours in `globals.css`       |
| Build     | `npm run build` — user runs it; don't run unprompted                     |

The user runs the dev server and builds in their own terminal; assume `npm run dev` is
already up on :3000 and ask if it looks down. Read-only `curl` checks against it are a quick
way to verify routes, redirects and server-rendered output; clicks and client-side behaviour
need a page test, a journey or the user's playtest.

**From a phone on the same wifi** (user-run, `<ip>` is the computer's address): start the app with
`NEXT_PUBLIC_API_URL=http://<ip>:8000 npm run dev`, and the API with
`CORS_ORIGINS=http://localhost:3000,http://<ip>:3000 .venv/bin/uvicorn app.main:app --reload --host 0.0.0.0`.
`allowedDevOrigins` in `next.config.ts` lets the page run at that address.

CI (`.github/workflows/ci.yml`) runs all the checks above and a build on every push.

Vitest covers pure logic in `src/libs/` (e.g. `guess.test.ts`, whose cases mirror the API's
guess-normalising tests: change both together).

**Page tests** (`tests/pages/`, jsdom) open an address with `visit()`, use the page as a player would and check
what they'd see. **Journeys** (`tests/journeys/`, Chrome) are only for what jsdom can't do: layout,
scrolling, real page loads. Both use `tests/fake-api.ts`, which follows the API contract: change them
together. Find things by role and name, never by class. Don't assert a preset's numbers, or repeat what a unit
test covers. jsdom refuses to submit a form with a slider between steps; browsers don't.

## Gotchas

- Next.js 16 / React 19 / Tailwind v4 may be newer than your training data — check
  `node_modules/next/dist/docs/` or the installed package's types rather than assuming APIs.
- Tailwind v4 is configured CSS-first (`@import "tailwindcss"` in `globals.css`). The v3-style
  `tailwind.config.js` isn't loaded (no `@config`) and its `content` paths don't include `src/`.

## Keeping docs current

- Fetch code or response types change → check against `../song-guesser-api/docs/api-contract.md`;
  record any mismatch in a "Known drift" section there, and remove it once the app matches (different repo — tell
  the user, it needs its own commit there).
- New scripts/commands → the Commands table. Component/state conventions → `.claude/rules/`.
- Run `/update-docs` before finishing a branch. Keep this file short.

## Notes & archive

- `docs/notes/` — the user's personal notes (`guesses.md`: words tried while playtesting). Leave as-is.
- `docs/archive/` — **gitignored**, local-only raw ChatGPT output; its useful parts live in
  `../song-guesser-api/docs/architecture.md`. Historical — don't treat as current or commit it.
