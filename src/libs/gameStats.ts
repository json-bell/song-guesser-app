import { LayoutToken, WordState } from "@/libs/gameTypes";

// A plain object so score tracking can later save it as is.
export type GameStats = {
  hasWon: boolean;
  guessCount: number;
  lyricWordsTotal: number;
  lyricWordsRevealed: number;
  lyricWordsHinted: number;
};

function wordIds(tokens: LayoutToken[]): number[] {
  return tokens
    .filter((token) => token.token_type === "word")
    .map((token) => token.token_id);
}

export function getGameStats(
  titleTokens: LayoutToken[],
  lyricTokens: LayoutToken[],
  words: Record<number, WordState>,
  guessCount: number,
): GameStats {
  const titleWordIds = wordIds(titleTokens);
  const lyricWords = wordIds(lyricTokens).map((id) => words[id]);
  return {
    // An unknown song comes back with no tokens; that isn't a win.
    hasWon:
      titleWordIds.length > 0 &&
      titleWordIds.every((id) => words[id].guessIsCorrect),
    guessCount,
    lyricWordsTotal: lyricWords.length,
    lyricWordsRevealed: lyricWords.filter((word) => word.guessIsCorrect).length,
    // Hinted = showing a closest guess that isn't the revealed word.
    lyricWordsHinted: lyricWords.filter(
      (word) => !word.guessIsCorrect && word.closestGuess !== null,
    ).length,
  };
}
