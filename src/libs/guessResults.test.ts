import { describe, expect, it } from "vitest";
import { GuessResponse, WordState } from "./gameTypes";
import { applyGuess } from "./guessResults";

function blank(len = 4): WordState {
  return { len, guessIsCorrect: false, closestGuess: null, similarity: -1 };
}

function response(
  guess: string,
  similarities: [number, number][] = [],
  reveals: [number, string][] = [],
): GuessResponse {
  return {
    guess,
    similarities: similarities.map(([token_id, similarity]) => ({
      token_id,
      similarity,
    })),
    reveals: reveals.map(([token_id, content]) => ({ token_id, content })),
  };
}

describe("applyGuess", () => {
  it("counts new reveals and hints", () => {
    const words = { 1: blank(), 2: blank(), 3: blank() };

    const { words: next, summary } = applyGuess(
      words,
      ["love"],
      [
        response(
          "love",
          [
            [2, 0.7],
            [3, 0.65],
          ],
          [[1, "love"]],
        ),
      ],
    );

    expect(summary).toEqual({
      pieces: ["love"],
      revealedIds: [1],
      hintedIds: [2, 3],
    });
    expect(next[1]).toMatchObject({
      guessIsCorrect: true,
      closestGuess: "love",
    });
    expect(next[2]).toMatchObject({ closestGuess: "love", similarity: 0.7 });
  });

  it("ignores hints that don't beat the best so far", () => {
    const words = { 1: { ...blank(), closestGuess: "heart", similarity: 0.8 } };

    const { words: next, summary } = applyGuess(
      words,
      ["love"],
      [response("love", [[1, 0.7]])],
    );

    expect(summary.hintedIds).toEqual([]);
    expect(next[1].closestGuess).toBe("heart");
  });

  it("ignores words already revealed", () => {
    const words = {
      1: {
        ...blank(),
        guessIsCorrect: true,
        closestGuess: "love",
        similarity: 1,
      },
    };

    const { summary } = applyGuess(
      words,
      ["lover"],
      [response("lover", [[1, 0.9]], [[1, "love"]])],
    );

    expect(summary).toMatchObject({ revealedIds: [], hintedIds: [] });
  });

  it("combines the pieces of one guess, a reveal beating a hint", () => {
    const words = { 1: blank(3), 2: blank(1) };

    const { summary } = applyGuess(
      words,
      ["can", "'t"],
      [
        response("can", [[2, 0.6]], [[1, "can"]]),
        response("'t", [], [[2, "t"]]),
      ],
    );

    expect(summary).toEqual({
      pieces: ["can", "'t"],
      revealedIds: [1, 2],
      hintedIds: [],
    });
  });

  it("ignores token ids from a previous game", () => {
    const { summary } = applyGuess(
      { 1: blank() },
      ["love"],
      [response("love", [[99, 0.9]], [[98, "x"]])],
    );

    expect(summary).toMatchObject({ revealedIds: [], hintedIds: [] });
  });
});
