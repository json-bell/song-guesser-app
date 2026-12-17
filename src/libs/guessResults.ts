import { GuessResponse, WordState } from "./gameTypes";

// What one guess changed on the board. Token ids rather than counts, so a future per-guess
// list (docs/planning/past-guesses.md) can reuse it; the display derives the counts.
export type GuessSummary = {
  pieces: string[];
  revealedIds: number[];
  hintedIds: number[];
};

/**
 * Applies a guess's responses (one per piece) to the board. Pure: returns the new board and
 * what changed. A reveal only counts on a word not yet revealed; a hint only counts if it
 * beats the word's best so far. A word hinted then revealed in the same guess counts as
 * revealed only.
 */
export function applyGuess(
  words: Record<number, WordState>,
  pieces: string[],
  responses: GuessResponse[],
): { words: Record<number, WordState>; summary: GuessSummary } {
  const next = { ...words };
  const revealed = new Set<number>();
  const hinted = new Set<number>();

  for (const response of responses) {
    // The API doesn't deduplicate across guesses, so keep the best per token.
    for (const { token_id, similarity } of response.similarities) {
      const current = next[token_id];
      // Unknown ids are from a guess sent during a previous game.
      if (
        !current ||
        current.guessIsCorrect ||
        current.similarity >= similarity
      )
        continue;
      next[token_id] = { ...current, closestGuess: response.guess, similarity };
      hinted.add(token_id);
    }

    for (const { token_id, content } of response.reveals) {
      const current = next[token_id];
      if (!current || current.guessIsCorrect) continue;
      next[token_id] = {
        ...current,
        closestGuess: content,
        similarity: 1,
        guessIsCorrect: true,
      };
      revealed.add(token_id);
    }
  }

  return {
    words: next,
    summary: {
      pieces,
      revealedIds: [...revealed],
      hintedIds: [...hinted].filter((id) => !revealed.has(id)),
    },
  };
}
