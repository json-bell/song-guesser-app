import {
  GameStartResponse,
  GuessResponse,
  LayoutToken,
  WordState,
} from "@/libs/gameTypes";
import { getBlankWords, inOrder, replayGuesses } from "@/libs/guessResults";
import { splitIntoLines } from "@/libs/tokenLines";

// A plain object, saved as is with the game.
export type GameStats = {
  // Guesses up to the one that revealed the last title word, so later ones don't change it.
  // null until the game is won.
  guessesToWin: number | null;
  lyricWordsRevealed: number;
  lyricWordsHinted: number;
  lyricWordsTotal: number;
};

// The title as text: `___'_ _____ __`, then `___'t Blame __` with what's been revealed.
export type TitleText = { hidden: string; uncovered: string };

export type GameProgress = { counts: GameStats; title: TitleText };

type Words = Record<number, WordState>;
type Responses = ReadonlyMap<string, GuessResponse>;

function wordIds(tokens: LayoutToken[]): number[] {
  return tokens
    .filter((token) => token.token_type === "word")
    .map((token) => token.token_id);
}

function countGuessesToWin(
  titleTokens: LayoutToken[],
  guesses: string[],
  responses: Responses,
): number | null {
  const hiddenIds = new Set(wordIds(titleTokens));
  // An unknown song comes back with no tokens; that isn't a win.
  if (hiddenIds.size === 0) return null;
  // Counted by place in the whole list, so a guess still loading doesn't change it.
  const winningIndex = guesses.findIndex((guess) => {
    responses
      .get(guess)
      ?.reveals.forEach(({ token_id }) => hiddenIds.delete(token_id));
    return hiddenIds.size === 0;
  });
  return winningIndex === -1 ? null : winningIndex + 1;
}

export function getGameStats(
  song: GameStartResponse,
  words: Words,
  // In the order they were guessed. Some may have no response yet.
  guesses: string[],
  responses: Responses,
): GameStats {
  const lyricWords = wordIds(song.tokens).map((id) => words[id]);
  return {
    guessesToWin: countGuessesToWin(song.title_tokens, guesses, responses),
    lyricWordsRevealed: lyricWords.filter((word) => word.guessIsCorrect).length,
    // Hinted = showing a closest guess that isn't the revealed word.
    lyricWordsHinted: lyricWords.filter(
      (word) => !word.guessIsCorrect && word.closestGuess !== null,
    ).length,
    lyricWordsTotal: lyricWords.length,
  };
}

function titleText(titleTokens: LayoutToken[], words: Words): string {
  return splitIntoLines(titleTokens)
    .flat()
    .map((part) => {
      if (part.kind === "text") return part.text;
      const { guessIsCorrect, closestGuess, len } = words[part.tokenId];
      return guessIsCorrect ? closestGuess : "_".repeat(len);
    })
    .join("");
}

/** What a saved game shows in the list, without asking the API. */
export function getGameProgress(
  song: GameStartResponse,
  guesses: string[],
  responses: Responses,
): GameProgress {
  const blankWords = getBlankWords(song);
  const words = replayGuesses(blankWords, inOrder(guesses, responses));
  return {
    counts: getGameStats(song, words, guesses, responses),
    title: {
      hidden: titleText(song.title_tokens, blankWords),
      uncovered: titleText(song.title_tokens, words),
    },
  };
}
