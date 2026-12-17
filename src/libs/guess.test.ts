import { describe, expect, it } from "vitest";
import { cleanGuess, parseGuess } from "./guess";

// Mirrors the API's guess cases (tests/language/test_words.py, TestGuessPieces, and the
// invalid guesses in tests/features/test_game.py): change both together.

describe("cleanGuess", () => {
  it.each([
    ["  Hello  ", "hello"],
    ["‘cause", "'cause"],
    ["’t", "'t"],
    ["Café", "café"],
  ])("%s → %s", (typed, expected) => {
    expect(cleanGuess(typed)).toBe(expected);
  });
});

describe("parseGuess", () => {
  it.each([
    ["hello", ["hello"]],
    ["Can't", ["can", "'t"]],
    ["Can’t", ["can", "'t"]],
    ["Taylor's", ["taylor", "'s"]],
    ["90's", ["90", "'s"]],
    ["d'Or", ["d", "'or"]],
    ["rock'n'roll", ["rock", "'n", "'roll"]],
    ["'t", ["'t"]],
    ["'cause", ["'cause"]],
    ["nothin'", ["nothin"]],
    ["  75  ", ["75"]],
  ])("%s → %j", (typed, expected) => {
    expect(parseGuess(typed)).toEqual({ kind: "pieces", pieces: expected });
  });

  it.each(["", "   "])("%j is empty", (typed) => {
    expect(parseGuess(typed)).toEqual({ kind: "empty" });
  });

  it.each([
    "'",
    "''",
    "!!!",
    "don't!",
    "hello-world",
    "can't stop",
    "can''t",
    "''em",
    "café",
  ])("%s is invalid", (typed) => {
    expect(parseGuess(typed)).toEqual({ kind: "invalid" });
  });
});
