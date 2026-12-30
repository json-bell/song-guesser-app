import { describe, expect, it } from "vitest";
import { getGameProgress } from "./gameStats";
import { GameStartResponse, GuessResponse, LayoutToken } from "./gameTypes";

const word = (token_id: number, length: number): LayoutToken => ({
  token_id,
  token_type: "word",
  length,
  content: null,
});
const text = (token_id: number, content: string): LayoutToken => ({
  token_id,
  token_type: "formatting",
  length: null,
  content,
});
const guess = (
  piece: string,
  reveals: Record<number, string> = {},
  hintedIds: number[] = [],
): GuessResponse => ({
  guess: piece,
  similarities: hintedIds.map((token_id) => ({ token_id, similarity: 0.5 })),
  reveals: Object.entries(reveals).map(([token_id, content]) => ({
    token_id: Number(token_id),
    content,
  })),
});

// Don't Blame Me
const song: GameStartResponse = {
  song_id: 132,
  title_tokens: [word(1, 3), text(2, "'"), word(3, 1), word(4, 5), word(5, 2)],
  tokens: [word(6, 4), word(7, 4), word(8, 2)],
};

const progress = (
  guesses: GuessResponse[],
  missing: string[] = [],
  ofSong = song,
) =>
  getGameProgress(
    ofSong,
    guesses.map((response) => response.guess),
    new Map(
      guesses
        .filter((response) => !missing.includes(response.guess))
        .map((response) => [response.guess, response]),
    ),
  );

const winning = [
  guess("don", { 1: "Don" }),
  guess("'t", { 3: "t" }),
  guess("constructor"),
  guess("blame", { 4: "Blame" }),
  guess("me", { 5: "Me", 8: "me" }),
];

describe("guessesToWin", () => {
  const guessesToWin = (...args: Parameters<typeof progress>) =>
    progress(...args).counts.guessesToWin;

  it("is null until every title word is revealed", () => {
    expect(guessesToWin([])).toBeNull();
    expect(guessesToWin(winning.slice(0, 4))).toBeNull();
  });

  it("counts up to the winning guess, and no further", () => {
    expect(guessesToWin(winning)).toBe(5);
    expect(guessesToWin([...winning, guess("you"), guess("we")])).toBe(5);
  });

  it("counts a guess whose response is missing", () => {
    expect(guessesToWin(winning, ["constructor"])).toBe(5);
    expect(guessesToWin(winning, ["blame"])).toBeNull();
  });

  it("isn't a win when the song has no title words", () => {
    expect(guessesToWin(winning, [], { ...song, title_tokens: [] })).toBeNull();
  });
});

describe("the rest of a game's progress", () => {
  it("counts lyric words only", () => {
    const { counts } = progress([guess("me", { 5: "Me", 8: "me" }, [6, 4])]);
    expect(counts).toEqual({
      guessesToWin: null,
      lyricWordsRevealed: 1,
      lyricWordsHinted: 1,
      lyricWordsTotal: 3,
    });
  });

  it("writes the title out, with blanks for what's hidden", () => {
    expect(progress([]).title).toEqual({
      hidden: "___'_ _____ __",
      uncovered: "___'_ _____ __",
    });
    expect(progress([winning[1], winning[3]]).title.uncovered).toBe(
      "___'t Blame __",
    );
    expect(progress(winning).title).toEqual({
      hidden: "___'_ _____ __",
      uncovered: "Don't Blame Me",
    });
  });

  it("doesn't put hints in the title", () => {
    expect(progress([guess("fault", {}, [4])]).title.uncovered).toBe(
      "___'_ _____ __",
    );
  });
});
