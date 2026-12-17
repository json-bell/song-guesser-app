import { describe, expect, it } from "vitest";
import { normaliseGuess, splitGuess } from "./guess";

// Mirrors the API's normalise / split_word cases (tests/language/test_words.py).

describe("normaliseGuess", () => {
  it.each([
    ["Hello", "hello"],
    ["Hello!", "hello"],
    ["can't", "can't"],
    ["Can’t", "can't"],
    ["123ABC", "123abc"],
    ["hello-world", "helloworld"],
    ["", ""],
    ["'t", "'t"],
    ["'Cause", "'cause"],
    ["nothin'", "nothin"],
    ["'em''", "'em"],
  ])("%s → %s", (text, expected) => {
    expect(normaliseGuess(text)).toBe(expected);
  });
});

describe("splitGuess", () => {
  it.each([
    ["hello", ["hello"]],
    ["Can't", ["can", "'t"]],
    ["Taylor's", ["taylor", "'s"]],
    ["90's", ["90", "'s"]],
    ["d'Or", ["d", "'or"]],
    ["rock'n'roll", ["rock", "'n", "'roll"]],
    ["'t", ["'t"]],
    ["'cause", ["'cause"]],
    ["nothin'", ["nothin"]],
    ["don’t!", ["don", "'t"]],
    ["", []],
    ["!!!", []],
  ])("%s → %j", (typed, expected) => {
    expect(splitGuess(typed)).toEqual(expected);
  });
});
