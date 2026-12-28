import { describe, expect, it } from "vitest";
import {
  DEFAULT_DIFFICULTY,
  describeDifficulty,
  getDifficultyName,
  PRESET_NAMES,
  PRESETS,
} from "./difficulty";
import { gameUrl, parseGameConfig } from "./gameConfig";

describe("getDifficultyName", () => {
  it.each(PRESET_NAMES)("names %s after a trip through the URL", (name) => {
    const url = new URL(
      gameUrl({ songId: 7, difficulty: PRESETS[name] }),
      "http://localhost",
    );
    const config = parseGameConfig("7", Object.fromEntries(url.searchParams));
    expect(config && getDifficultyName(config.difficulty)).toBe(name);
  });

  it("is Custom when any threshold differs from a preset", () => {
    expect(getDifficultyName({ ...PRESETS.Hard, threshold: 0.49 })).toBe(
      "Custom",
    );
  });

  it("is Medium by default", () => {
    expect(getDifficultyName(DEFAULT_DIFFICULTY)).toBe("Medium");
  });
});

describe("PRESETS", () => {
  it.each(PRESET_NAMES)("%s never reveals below its hint threshold", (name) => {
    const preset = PRESETS[name];
    expect(preset.reveal_threshold).toBeGreaterThanOrEqual(preset.threshold);
    expect(preset.title_reveal_threshold).toBeGreaterThanOrEqual(
      preset.title_threshold,
    );
  });
});

describe("describeDifficulty", () => {
  it("shows the name and the thresholds, without trailing zeros", () => {
    // Not a preset's numbers, so tuning the presets can't break this.
    expect(
      describeDifficulty({
        threshold: 0.45,
        reveal_threshold: 0.8,
        title_threshold: 0.61,
        title_reveal_threshold: 1,
      }),
    ).toBe("Custom (lyrics 0.45 / 0.8 · title 0.61 / 1)");
  });
});
