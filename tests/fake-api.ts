import type {
  DailySongResponse,
  Difficulty,
  GameStartResponse,
  GuessResponse,
  LayoutToken,
} from "@/libs/gameTypes";

// Stands in for the API in the page and journey tests, following its contract
// (../song-guesser-api/docs/api-contract.md). The songs are made up.

const VERSE = "glass harbour in the rain\nrain on the glass";
export const RANDOM_SONG = 1;
export const CHOSEN_SONG = 2;
export const DAILY_SONG = 3;
const SONGS: Record<number, { title: string; lyrics: string }> = {
  [RANDOM_SONG]: {
    title: "Paper Boats",
    lyrics: "paper boats on the river\nthe river runs home",
  },
  [CHOSEN_SONG]: { title: "Quiet Lantern", lyrics: "a lantern on the hill" },
  // Long enough to scroll
  [DAILY_SONG]: {
    title: "Glass Harbour",
    lyrics: Array(15).fill(VERSE).join("\n"),
  },
};

// How close a guess is to a word it isn't.
const SIMILARITIES: Record<string, Record<string, number>> = {
  ship: { boats: 0.7 },
};

type Token = LayoutToken & { text: string; isTitle: boolean };

function tokenise({ title, lyrics }: { title: string; lyrics: string }) {
  const parts = [
    ...title.split(" ").map((text) => ({ text, isTitle: true })),
    ...lyrics.split(/(\n)| /).map((text) => ({ text, isTitle: false })),
  ].filter(({ text }) => text);
  return parts.map(({ text, isTitle }, index): Token => {
    const shared = { token_id: index + 1, text, isTitle };
    return text === "\n"
      ? { ...shared, token_type: "formatting", length: null, content: text }
      : { ...shared, token_type: "word", length: text.length, content: null };
  });
}

function layout(tokens: Token[], isTitle: boolean): LayoutToken[] {
  return tokens
    .filter((token) => token.isTitle === isTitle)
    .map(({ token_id, token_type, length, content }) => {
      return { token_id, token_type, length, content } as LayoutToken;
    });
}

function score(guess: string, tokens: Token[], limits: Difficulty) {
  const result: GuessResponse = { guess, similarities: [], reveals: [] };
  for (const { token_id, token_type, text, isTitle } of tokens) {
    if (token_type !== "word") continue;
    const word = text.toLowerCase();
    const similarity = word === guess ? 1 : (SIMILARITIES[guess]?.[word] ?? 0);
    const hintAt = isTitle ? limits.title_threshold : limits.threshold;
    const revealAt = isTitle
      ? limits.title_reveal_threshold
      : limits.reveal_threshold;
    if (similarity >= revealAt)
      result.reveals.push({ token_id, content: text });
    else if (similarity >= hintAt)
      result.similarities.push({ token_id, similarity });
  }
  return result;
}

export type Answer = { status: number; body: unknown };

const ok = (body: unknown): Answer => ({ status: 200, body });
const error = (status: number, code: string, detail: string): Answer => ({
  status,
  body: { code, detail },
});

/** Paths the API answers. The app's own pages never start with these. */
export const API_PATHS = /^\/(songs|health|game\/(start|guess|guesses))\//;

/** `body` is a POST's, as text. */
export function answer(url: URL, today: string, body?: string): Answer {
  const { pathname, searchParams } = url;
  if (pathname === "/health/db") return ok({ database: 1 });
  if (pathname === "/songs/random") return ok({ song_id: RANDOM_SONG });
  if (pathname === "/songs/daily")
    return ok({ song_id: DAILY_SONG, date: today } satisfies DailySongResponse);

  const [, , action, id] = pathname.split("/");
  const songId = Number(id);
  const song = SONGS[songId];
  if (!song)
    return error(404, "song_not_found", `Song with ID ${id} not found.`);
  const tokens = tokenise(song);
  if (action === "start")
    return ok({
      song_id: songId,
      title_tokens: layout(tokens, true),
      tokens: layout(tokens, false),
    } satisfies GameStartResponse);

  if (action === "guesses") {
    const { guesses, ...limits } = JSON.parse(body ?? "");
    const results = (guesses as string[]).map((guess) => {
      const scored = answerGuess(guess, tokens, limits);
      return scored.status === 200
        ? scored.body
        : { guess, error: scored.body };
    });
    return ok({ results });
  }

  const limit = (name: keyof Difficulty) => Number(searchParams.get(name));
  return answerGuess(searchParams.get("guess") ?? "", tokens, {
    threshold: limit("threshold"),
    reveal_threshold: limit("reveal_threshold"),
    title_threshold: limit("title_threshold"),
    title_reveal_threshold: limit("title_reveal_threshold"),
  });
}

function answerGuess(guess: string, tokens: Token[], limits: Difficulty) {
  const isKnown =
    guess in SIMILARITIES ||
    Object.values(SONGS).some(({ title, lyrics }) =>
      `${title} ${lyrics}`.toLowerCase().split(/\s/).includes(guess),
    );
  if (!isKnown)
    return error(422, "unknown_word", `"${guess}" isn't a word we know.`);
  return ok(score(guess, tokens, limits));
}
