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

export type GuessResponse = {
  guess: string;
  similarities: { token_id: number; similarity: number }[];
  reveals: { token_id: number; content: string }[];
};

// Per-word game state, keyed by token_id. Title and lyric words share one map.
export type WordState = {
  len: number;
  guessIsCorrect: boolean;
  closestGuess: null | string;
  similarity: number;
};

// Sent as-is as /game/guess query params, so the keys match the API's names.
export type Difficulty = {
  threshold: number;
  reveal_threshold: number;
  title_threshold: number;
  title_reveal_threshold: number;
};

export const DEFAULT_DIFFICULTY: Difficulty = {
  threshold: 0.4,
  reveal_threshold: 0.8,
  title_threshold: 0.6,
  title_reveal_threshold: 1,
};

// Chosen before a game starts and fixed for the whole game.
export type GameConfig = {
  songId: number;
  difficulty: Difficulty;
};
