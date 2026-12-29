import { Dimming, HintColours } from "./displaySettings";

// Hint closeness (ticket 009): a hinted word's text colour from its best similarity.
// A scale maps a position (0 farthest, 1 closest) to a CSS colour. Scales use theme tokens, so
// they work in light and dark.
type ClosenessScale = (position: number) => string;

const SCALES: Record<HintColours, ClosenessScale> = {
  // Red → amber → green → blue as the guess gets closer.
  "red-blue": (position) =>
    `oklch(var(--hint-hue-lightness) 0.15 ${(25 + position * 225).toFixed(0)})`,
  // Far hints fade towards the background, close ones stand out.
  grey: (position) =>
    `color-mix(in oklch, var(--hint-near) ${toPercent(position)}, var(--hint-far))`,
  // Told apart by people with red-green colour blindness.
  "yellow-purple": (position) =>
    `color-mix(in oklab, var(--hint-purple) ${toPercent(position)}, var(--hint-yellow))`,
};

// The farthest hints' opacity. It rises to 1 for the closest.
const FARTHEST_OPACITY: Record<Dimming, number> = {
  off: 1,
  weak: 0.7,
  strong: 0.5,
};

function toPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

function clampToUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

// The similarities a game can hint at: a word shows a hint from `hintAt`, and is revealed
// from `revealAt`. The title and the lyrics have their own range.
export type HintRange = { hintAt: number; revealAt: number };

// Where a similarity sits in the hint range: 0 just hinted, 1 about to be revealed. The
// whole scale is spread over the range, since similarities outside it never show as hints.
export function positionInRange(
  similarity: number,
  { hintAt, revealAt }: HintRange,
): number {
  const span = revealAt - hintAt;
  if (span <= 0) return 1;
  return clampToUnit((similarity - hintAt) / span);
}

export function closenessColour(
  position: number,
  hintColours: HintColours,
  dimming: Dimming,
): string {
  const colour = SCALES[hintColours](position);
  const farthest = FARTHEST_OPACITY[dimming];
  const opacity = farthest + (1 - farthest) * position;
  return opacity === 1
    ? colour
    : `color-mix(in oklab, ${colour} ${toPercent(opacity)}, transparent)`;
}
