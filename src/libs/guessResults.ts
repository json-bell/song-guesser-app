import {
  GameStartResponse,
  GuessResponse,
  LayoutToken,
  WordState,
} from "./gameTypes";

// The board is never stored: it's replayed from the guesses' responses, in the order they were
// made, so what a guess is credited with can't drift from what's on screen.

type Words = Record<number, WordState>;

// What a guess accounts for on the board right now. Its hints drop as closer guesses take
// them over; its reveals never change.
export type GuessEffect = {
  revealedIds: number[];
  hintedIds: number[];
  // Words it would have revealed, had an earlier guess not got there first.
  alreadyFoundIds: number[];
};

export type Highlight = "revealed" | "hinted" | "alreadyFound";

export function getBlankWords(song: GameStartResponse): Words {
  // Title and lyric token ids never collide, so both share one state map.
  const allTokens: LayoutToken[] = [...song.title_tokens, ...song.tokens];
  return Object.fromEntries(
    allTokens
      .filter((token) => token.token_type === "word")
      .map(({ length, token_id }): [number, WordState] => [
        token_id,
        {
          closestGuess: null,
          len: length,
          similarity: -1,
          guessIsCorrect: false,
          foundBy: null,
        },
      ]),
  );
}

/** The responses that have arrived, in the order guessed rather than the order they arrived. */
export function inOrder(
  guesses: string[],
  responses: ReadonlyMap<string, GuessResponse>,
): GuessResponse[] {
  return guesses.flatMap((guess) => responses.get(guess) ?? []);
}

function applyResponse(words: Words, response: GuessResponse): Words {
  const next = { ...words };

  // The API doesn't deduplicate across guesses, so keep the best per token.
  for (const { token_id, similarity } of response.similarities) {
    const current = next[token_id];
    if (!current || current.guessIsCorrect || current.similarity >= similarity)
      continue;
    next[token_id] = {
      ...current,
      closestGuess: response.guess,
      similarity,
      foundBy: response.guess,
    };
  }

  for (const { token_id, content } of response.reveals) {
    const current = next[token_id];
    if (!current || current.guessIsCorrect) continue;
    next[token_id] = {
      ...current,
      closestGuess: content,
      similarity: 1,
      guessIsCorrect: true,
      foundBy: response.guess,
    };
  }

  return next;
}

export function replayGuesses(
  blankWords: Words,
  responses: GuessResponse[],
): Words {
  return responses.reduce(applyResponse, blankWords);
}

/** `responses` are one guess's: one per piece, so `can't` counts as a whole. */
export function getGuessEffect(
  words: Words,
  responses: GuessResponse[],
): GuessEffect {
  const pieces = new Set(responses.map((response) => response.guess));
  const isOwn = ({ foundBy }: WordState) =>
    foundBy !== null && pieces.has(foundBy);

  const ownIds = Object.keys(words)
    .map(Number)
    .filter((id) => isOwn(words[id]));
  const matchedIds = new Set(
    responses.flatMap(({ reveals }) => reveals.map(({ token_id }) => token_id)),
  );

  return {
    revealedIds: ownIds.filter((id) => words[id].guessIsCorrect),
    hintedIds: ownIds.filter((id) => !words[id].guessIsCorrect),
    alreadyFoundIds: [...matchedIds].filter(
      (id) => words[id] && !isOwn(words[id]),
    ),
  };
}

export function getHighlights(effect: GuessEffect): Record<number, Highlight> {
  const mark = (ids: number[], highlight: Highlight) =>
    ids.map((id): [number, Highlight] => [id, highlight]);
  return Object.fromEntries([
    ...mark(effect.revealedIds, "revealed"),
    ...mark(effect.hintedIds, "hinted"),
    ...mark(effect.alreadyFoundIds, "alreadyFound"),
  ]);
}
