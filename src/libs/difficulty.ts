import { Difficulty } from "@/libs/gameTypes";

// A difficulty is only ever its four thresholds. Its name is worked out from them, never
// stored, so the two can't disagree and a game's URL needs nothing extra.

export type PresetName = "Easy" | "Medium" | "Hard" | "Impossible";

export const PRESETS: Record<PresetName, Difficulty> = {
  Easy: {
    threshold: 0.2,
    reveal_threshold: 0.5,
    title_threshold: 0.4,
    title_reveal_threshold: 0.7,
  },
  Medium: {
    threshold: 0.4,
    reveal_threshold: 0.8,
    title_threshold: 0.6,
    title_reveal_threshold: 1,
  },
  Hard: {
    threshold: 0.5,
    reveal_threshold: 0.8,
    title_threshold: 0.8,
    title_reveal_threshold: 1,
  },
  Impossible: {
    threshold: 1,
    reveal_threshold: 1,
    title_threshold: 1,
    title_reveal_threshold: 1,
  },
};

export const PRESET_NAMES = Object.keys(PRESETS) as PresetName[];

export const DEFAULT_DIFFICULTY = PRESETS.Medium;

export const DIFFICULTY_KEYS = Object.keys(
  DEFAULT_DIFFICULTY,
) as (keyof Difficulty)[];

export function getDifficultyName(
  difficulty: Difficulty,
): PresetName | "Custom" {
  return (
    PRESET_NAMES.find((name) =>
      DIFFICULTY_KEYS.every((key) => PRESETS[name][key] === difficulty[key]),
    ) ?? "Custom"
  );
}

export function describeDifficulty(difficulty: Difficulty): string {
  const format = (value: number) => value.toFixed(2);
  return (
    `${getDifficultyName(difficulty)} ` +
    `(lyrics hint ≥ ${format(difficulty.threshold)}, reveal ≥ ${format(difficulty.reveal_threshold)} · ` +
    `title hint ≥ ${format(difficulty.title_threshold)}, reveal ≥ ${format(difficulty.title_reveal_threshold)})`
  );
}
