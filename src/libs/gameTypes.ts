// Response types mirror ../song-guesser-api/docs/api-contract.md exactly.
export type LayoutToken =
  | { token_id: number; token_type: "word"; length: number; content: null }
  | {
      token_id: number;
      token_type: "formatting";
      length: null;
      content: string;
    };

export type GameStartResponse = {
  song_id: number;
  title_tokens: LayoutToken[];
  tokens: LayoutToken[];
};

// Every error the API writes, except FastAPI's own validation errors (detail is a list).
export type ApiErrorResponse = { detail: string; code: string };

export type RandomSongResponse = { song_id: number };

// date is today in UTC: "2026-12-30".
export type DailySongResponse = { song_id: number; date: string };

export type GuessResponse = {
  guess: string;
  similarities: { token_id: number; similarity: number }[];
  reveals: { token_id: number; content: string }[];
};

// One guess among several that couldn't be scored.
export type FailedGuess = { guess: string; error: ApiErrorResponse };

// One result per guess, in the order sent.
export type GuessesResponse = { results: (GuessResponse | FailedGuess)[] };

// Per-word game state, keyed by token_id. Title and lyric words share one map.
export type WordState = {
  len: number;
  guessIsCorrect: boolean;
  closestGuess: null | string;
  similarity: number;
  // The guess credited with the current hint or reveal. Once revealed, closestGuess holds the
  // real word instead, which can differ from the guess.
  foundBy: null | string;
};

// Sent as-is to /game/guess and /game/guesses, so the keys match the API's names.
export type Difficulty = {
  threshold: number;
  reveal_threshold: number;
  title_threshold: number;
  title_reveal_threshold: number;
};

// Chosen before a game starts and fixed for the whole game.
export type GameConfig = {
  songId: number;
  difficulty: Difficulty;
};
