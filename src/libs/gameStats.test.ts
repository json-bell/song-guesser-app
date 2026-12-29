import { describe, expect, it } from "vitest";
import { getGameStats } from "./gameStats";
import { GuessResponse, LayoutToken } from "./gameTypes";

const word = (token_id: number): LayoutToken => ({
  token_id,
  token_type: "word",
  length: 4,
  content: null,
});
const bracket: LayoutToken = {
  token_id: 9,
  token_type: "formatting",
  length: null,
  content: "(",
};
const guess = (text: string, ...revealedIds: number[]): GuessResponse => ({
  guess: text,
  similarities: [],
  reveals: revealedIds.map((token_id) => ({ token_id, content: text })),
});

const title = [word(1), bracket, word(2)];
const guessesToWin = (titleTokens: LayoutToken[], responses: GuessResponse[]) =>
  getGameStats(titleTokens, [], {}, responses).guessesToWin;

describe("guessesToWin", () => {
  it("is null until every title word is revealed", () => {
    expect(guessesToWin(title, [])).toBeNull();
    expect(guessesToWin(title, [guess("a", 1), guess("b")])).toBeNull();
  });

  it("counts up to the winning guess, and no further", () => {
    const winning = [guess("a", 1), guess("b"), guess("c", 2)];
    expect(guessesToWin(title, winning)).toBe(3);
    expect(guessesToWin(title, [...winning, guess("d"), guess("e")])).toBe(3);
  });

  it("isn't a win when the song has no title words", () => {
    expect(guessesToWin([], [guess("a", 1)])).toBeNull();
  });
});
