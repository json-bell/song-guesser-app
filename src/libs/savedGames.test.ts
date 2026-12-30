import { describe, expect, it } from "vitest";
import { PRESETS } from "./difficulty";
import {
  parseSavedGame,
  parseSavedGames,
  SavedGame,
  withProgress,
} from "./savedGames";

const game: SavedGame = {
  version: 1,
  id: "k3f9",
  songId: 132,
  difficulty: PRESETS.Medium,
  songChoice: "random",
  createdAt: "2026-12-30T14:00:12.000Z",
  updatedAt: "2026-12-30T14:06:41.000Z",
  guesses: ["love", "can", "'t"],
  counts: {
    guessesToWin: null,
    lyricWordsRevealed: 14,
    lyricWordsHinted: 117,
    lyricWordsTotal: 467,
  },
  title: { hidden: "___'_ _____ __", uncovered: "___'t _____ __" },
};

describe("parseSavedGame", () => {
  it("reads back what was saved", () => {
    expect(parseSavedGame(JSON.stringify(game))).toEqual(game);
  });

  it("reads back a daily, with its date", () => {
    const daily = { ...game, songChoice: "daily", dailyDate: "2026-12-30" };
    expect(parseSavedGame(JSON.stringify(daily))).toEqual(daily);
  });

  it.each([
    ["nothing", null],
    ["broken JSON", '{"version": 1'],
    ["another type", "[]"],
    ["a later version", JSON.stringify({ ...game, version: 2 })],
    ["an unknown song choice", JSON.stringify({ ...game, songChoice: "x" })],
    [
      "a daily without its date",
      JSON.stringify({ ...game, songChoice: "daily" }),
    ],
    [
      "a daily with a bad date",
      JSON.stringify({ ...game, songChoice: "daily", dailyDate: "30 Dec" }),
    ],
    ["a bad date", JSON.stringify({ ...game, updatedAt: "yesterday" })],
    ["a guess that isn't text", JSON.stringify({ ...game, guesses: [1] })],
    [
      "a missing threshold",
      JSON.stringify({ ...game, difficulty: { threshold: 0.4 } }),
    ],
    ["no counts", JSON.stringify({ ...game, counts: undefined })],
    ["no title", JSON.stringify({ ...game, title: null })],
  ])("ignores %s", (_, text) => {
    expect(parseSavedGame(text)).toBeNull();
  });
});

describe("parseSavedGames", () => {
  it("puts the last played first and leaves out the unreadable", () => {
    const newer = { ...game, id: "new", updatedAt: "2026-12-31T09:00:00.000Z" };
    const texts = [JSON.stringify(game), "junk", JSON.stringify(newer)];
    expect(parseSavedGames(texts).map(({ id }) => id)).toEqual(["new", "k3f9"]);
  });
});

describe("withProgress", () => {
  const now = "2026-12-31T10:00:00.000Z";
  const progress = {
    counts: { ...game.counts, lyricWordsRevealed: 20 },
    title: { ...game.title, uncovered: "___'t Blame __" },
  };

  it("adds a new guess and says it was played now", () => {
    const next = withProgress(game, [...game.guesses, "blame"], progress, now);
    expect(next).toEqual({
      ...game,
      ...progress,
      guesses: ["love", "can", "'t", "blame"],
      updatedAt: now,
    });
  });

  it("doesn't count loading the same guesses as playing", () => {
    const next = withProgress(game, game.guesses, progress, now);
    expect(next.updatedAt).toBe(game.updatedAt);
    expect(next.counts.lyricWordsRevealed).toBe(20);
  });

  it("keeps a guess another tab added", () => {
    const saved = { ...game, guesses: [...game.guesses, "you"] };
    const next = withProgress(saved, [...game.guesses, "me"], progress, now);
    expect(next.guesses).toEqual(["love", "can", "'t", "you", "me"]);
  });
});
