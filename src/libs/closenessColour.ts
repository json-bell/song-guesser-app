import { Dimming, HintColours } from "./displaySettings";

// Hint closeness (ticket 009): a hinted word's text colour from its best similarity.
// Each scale blends two theme tokens, so it works in light and dark. "oklch" blends through the
// hues between them, "oklab" goes straight across.
const SCALES: Record<
  HintColours,
  { farthest: string; closest: string; blend: "oklch" | "oklab" }
> = {
  // Through amber: straight across turns brown.
  "red-green": {
    farthest: "--hint-red",
    closest: "--hint-green",
    blend: "oklch",
  },
  // Clear with red-green colour blindness. By hue it would pass through green.
  "orange-blue": {
    farthest: "--hint-orange",
    closest: "--hint-blue",
    blend: "oklab",
  },
  grey: { farthest: "--hint-far", closest: "--hint-near", blend: "oklch" },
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

/** `position` is 0 for the farthest hints and 1 for the closest. */
export function closenessColour(
  position: number,
  hintColours: HintColours,
  dimming: Dimming,
): string {
  const { farthest, closest, blend } = SCALES[hintColours];
  const colour = `color-mix(in ${blend}, var(${closest}) ${toPercent(position)}, var(${farthest}))`;
  const farthestOpacity = FARTHEST_OPACITY[dimming];
  const opacity = farthestOpacity + (1 - farthestOpacity) * position;
  return opacity === 1
    ? colour
    : `color-mix(in oklab, ${colour} ${toPercent(opacity)}, transparent)`;
}
