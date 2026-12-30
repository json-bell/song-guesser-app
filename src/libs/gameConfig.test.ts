import { describe, expect, it } from "vitest";
import { DEFAULT_DIFFICULTY, PRESETS } from "./difficulty";
import { cleanSongIdInput, newGameUrl, parseNewGameConfig } from "./gameConfig";

describe("parseNewGameConfig", () => {
  it("has no song by default, which means random", () => {
    expect(parseNewGameConfig({})).toEqual({
      songId: null,
      difficulty: DEFAULT_DIFFICULTY,
    });
  });

  it("takes a song ID from the link", () => {
    expect(parseNewGameConfig({ songId: "5" }).songId).toBe(5);
  });

  it.each(["abc", "0", "-3", "1.5"])("ignores the song ID %s", (songId) => {
    expect(parseNewGameConfig({ songId }).songId).toBeNull();
  });

  it("carries the difficulty over from a game, but not the song", () => {
    const url = new URL(newGameUrl(PRESETS.Hard), "http://localhost");
    expect(parseNewGameConfig(Object.fromEntries(url.searchParams))).toEqual({
      songId: null,
      difficulty: PRESETS.Hard,
    });
  });
});

describe("newGameUrl with a song", () => {
  it("fills in the song and the difficulty", () => {
    const url = new URL(newGameUrl(PRESETS.Hard, 15), "http://localhost");
    expect(parseNewGameConfig(Object.fromEntries(url.searchParams))).toEqual({
      songId: 15,
      difficulty: PRESETS.Hard,
    });
  });
});

describe("cleanSongIdInput", () => {
  it.each([
    ["42", "42"],
    [" 4a2.", "42"],
    ["-7", "7"],
    ["abc", ""],
    ["12345678901234", "123456789"],
  ])("%j → %j", (typed, expected) => {
    expect(cleanSongIdInput(typed)).toBe(expected);
  });
});
