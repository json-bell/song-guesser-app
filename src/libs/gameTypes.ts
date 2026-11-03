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
