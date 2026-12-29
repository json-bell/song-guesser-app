import { GuessResponse, LayoutToken, WordState } from "@/libs/gameTypes";

// A plain object so score tracking can later save it as is.
export type GameStats = {
  // Guesses up to the one that revealed the last title word, so later ones don't change it.
  // null until the game is won.
  guessesToWin: number | null;
  lyricWordsTotal: number;
  lyricWordsRevealed: number;
  lyricWordsHinted: number;
};

function wordIds(tokens: LayoutToken[]): number[] {
  return tokens
    .filter((token) => token.token_type === "word")
    .map((token) => token.token_id);
}

function countGuessesToWin(
  titleTokens: LayoutToken[],
  responses: GuessResponse[],
): number | null {
  const hiddenIds = new Set(wordIds(titleTokens));
  // An unknown song comes back with no tokens; that isn't a win.
  if (hiddenIds.size === 0) return null;
  const winningIndex = responses.findIndex(({ reveals }) => {
    reveals.forEach(({ token_id }) => hiddenIds.delete(token_id));
    return hiddenIds.size === 0;
  });
  return winningIndex === -1 ? null : winningIndex + 1;
}

export function getGameStats(
  titleTokens: LayoutToken[],
  lyricTokens: LayoutToken[],
  words: Record<number, WordState>,
  // In the order they were guessed.
  responses: GuessResponse[],
): GameStats {
  const lyricWords = wordIds(lyricTokens).map((id) => words[id]);
  return {
    guessesToWin: countGuessesToWin(titleTokens, responses),
    lyricWordsTotal: lyricWords.length,
    lyricWordsRevealed: lyricWords.filter((word) => word.guessIsCorrect).length,
    // Hinted = showing a closest guess that isn't the revealed word.
    lyricWordsHinted: lyricWords.filter(
      (word) => !word.guessIsCorrect && word.closestGuess !== null,
    ).length,
  };
}
