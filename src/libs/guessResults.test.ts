import { describe, expect, it } from "vitest";
import { GuessResponse, WordState } from "./gameTypes";
import {
  getGuessEffect,
  getHighlights,
  inOrder,
  replayGuesses,
} from "./guessResults";

function blank(len = 4): WordState {
  return {
    len,
    guessIsCorrect: false,
    closestGuess: null,
    similarity: -1,
    foundBy: null,
  };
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

describe("replayGuesses", () => {
  it("applies reveals and hints", () => {
    const words = replayGuesses({ 1: blank(), 2: blank(), 3: blank() }, [
      response("love", [[2, 0.7]], [[1, "love"]]),
    ]);

    expect(words[1]).toMatchObject({
      guessIsCorrect: true,
      closestGuess: "love",
    });
    expect(words[2]).toMatchObject({ closestGuess: "love", similarity: 0.7 });
    expect(words[3]).toEqual(blank());
  });

  it("keeps the closest hint, whichever came first", () => {
    const words = replayGuesses({ 1: blank(), 2: blank() }, [
      response("heart", [
        [1, 0.8],
        [2, 0.6],
      ]),
      response("love", [
        [1, 0.7],
        [2, 0.7],
      ]),
    ]);

    expect(words[1].closestGuess).toBe("heart");
    expect(words[2].closestGuess).toBe("love");
  });

  it("credits a near reveal to the guess, but shows the real word", () => {
    const words = replayGuesses({ 1: blank() }, [
      response("know", [], [[1, "knows"]]),
    ]);

    expect(words[1]).toMatchObject({ closestGuess: "knows", foundBy: "know" });
  });

  it("ignores token ids that aren't on the board", () => {
    const words = { 1: blank() };
    const stray = response("love", [[99, 0.9]], [[98, "x"]]);

    expect(replayGuesses(words, [stray])).toEqual(words);
    expect(getGuessEffect(words, [stray])).toEqual({
      revealedIds: [],
      hintedIds: [],
      alreadyFoundIds: [],
    });
  });
});

describe("getGuessEffect", () => {
  // The ticket's example: know ×2 (1, 2), knows (3) and knew ×3 (4, 5, 6).
  const song = Object.fromEntries(
    [1, 2, 3, 4, 5, 6].map((id) => [id, blank()]),
  );
  const knowAndKnows: [number, string][] = [
    [1, "know"],
    [2, "know"],
    [3, "knows"],
  ];
  const know = response(
    "know",
    [
      [4, 0.65],
      [5, 0.65],
      [6, 0.65],
    ],
    knowAndKnows,
  );
  const knows = response(
    "knows",
    [
      [4, 0.6],
      [5, 0.6],
      [6, 0.6],
    ],
    knowAndKnows,
  );
  const knew = response(
    "knew",
    [],
    [
      [4, "knew"],
      [5, "knew"],
      [6, "knew"],
    ],
  );

  it("counts what a new guess changed", () => {
    expect(getGuessEffect(replayGuesses(song, [know]), [know])).toEqual({
      revealedIds: [1, 2, 3],
      hintedIds: [4, 5, 6],
      alreadyFoundIds: [],
    });
  });

  it("counts reveals an earlier guess got to first as already found", () => {
    const words = replayGuesses(song, [know, knows]);
    expect(getGuessEffect(words, [knows])).toEqual({
      revealedIds: [],
      hintedIds: [],
      alreadyFoundIds: [1, 2, 3],
    });
  });

  it("drops hints a later guess took over, and keeps reveals", () => {
    const words = replayGuesses(song, [know, knows, knew]);
    expect(getGuessEffect(words, [know])).toEqual({
      revealedIds: [1, 2, 3],
      hintedIds: [],
      alreadyFoundIds: [],
    });
  });

  it("combines the pieces of one guess, a reveal beating a hint", () => {
    const can = response("can", [[2, 0.6]], [[1, "can"]]);
    const t = response("'t", [], [[2, "t"]]);
    const words = replayGuesses({ 1: blank(3), 2: blank(1) }, [can, t]);

    expect(getGuessEffect(words, [can, t])).toEqual({
      revealedIds: [1, 2],
      hintedIds: [],
      alreadyFoundIds: [],
    });
  });
});

describe("getHighlights", () => {
  it("gives every counted word its own highlight", () => {
    expect(
      getHighlights({
        revealedIds: [1],
        hintedIds: [2, 3],
        alreadyFoundIds: [4],
      }),
    ).toEqual({ 1: "revealed", 2: "hinted", 3: "hinted", 4: "alreadyFound" });
  });
});

describe("inOrder", () => {
  it("gives the same board whatever order the responses arrive in", () => {
    // A tie, which the earlier guess wins, and a closer guess made last.
    const you = response("you", [[1, 0.5]]);
    const me = response("me", [
      [1, 0.5],
      [2, 0.4],
    ]);
    const us = response("us", [[2, 0.6]]);
    const board = (...arrived: GuessResponse[]) =>
      replayGuesses(
        { 1: blank(), 2: blank() },
        inOrder(
          ["you", "me", "us"],
          new Map(arrived.map((each) => [each.guess, each])),
        ),
      );
    expect(board(us, me, you)).toEqual(board(you, me, us));
    expect(board(us, me, you)[1].closestGuess).toBe("you");
  });

  it("skips a guess that has no response yet", () => {
    const you = response("you");
    expect(inOrder(["me", "you"], new Map([["you", you]]))).toEqual([you]);
  });
});
