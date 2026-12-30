import { describe, expect, it } from "vitest";
import { isTodaysDaily, sourceForStartingAgain, todayUtc } from "./daily";
import { describeSongChoice, formatDailyDate } from "./describeSavedGame";
import { PRESETS } from "./difficulty";
import { SavedGame, SongSource } from "./savedGames";

const gameFrom = (source: SongSource): SavedGame => ({
  version: 1,
  id: "k3f9",
  songId: 201,
  difficulty: PRESETS.Medium,
  createdAt: "2026-12-30T14:00:12.000Z",
  updatedAt: "2026-12-30T14:06:41.000Z",
  guesses: [],
  counts: {
    guessesToWin: null,
    lyricWordsRevealed: 0,
    lyricWordsHinted: 0,
    lyricWordsTotal: 467,
  },
  title: { hidden: "___", uncovered: "___" },
  ...source,
});

const daily = gameFrom({ songChoice: "daily", dailyDate: "2026-12-30" });

describe("todayUtc", () => {
  it("changes at midnight UTC", () => {
    expect(todayUtc(new Date("2026-12-30T23:59:59.999Z"))).toBe("2026-12-30");
    expect(todayUtc(new Date("2026-12-31T00:00:00.000Z"))).toBe("2026-12-31");
  });
});

describe("a daily game", () => {
  it("is today's only on its own day", () => {
    expect(isTodaysDaily(daily, "2026-12-30")).toBe(true);
    expect(isTodaysDaily(daily, "2026-12-31")).toBe(false);
    expect(
      isTodaysDaily(gameFrom({ songChoice: "random" }), "2026-12-30"),
    ).toBe(false);
  });

  it("stays a daily when started again on its day, and not after", () => {
    expect(sourceForStartingAgain(daily, "2026-12-30")).toEqual({
      songChoice: "daily",
      dailyDate: "2026-12-30",
    });
    expect(sourceForStartingAgain(daily, "2026-12-31")).toEqual({
      songChoice: "specific",
    });
  });

  it("is described with its day", () => {
    expect(describeSongChoice(daily)).toMatch(/^Daily · .*30/);
  });
});

describe("formatDailyDate", () => {
  it("adds the year only for another year", () => {
    expect(
      formatDailyDate("2026-12-30", new Date("2026-12-31T10:00:00Z")),
    ).not.toContain("2026");
    expect(
      formatDailyDate("2026-12-30", new Date("2027-01-01T10:00:00Z")),
    ).toContain("2026");
  });
});
