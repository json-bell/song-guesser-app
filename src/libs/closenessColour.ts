import { Dimming, HintColours } from "./displaySettings";

// Hint closeness (ticket 009): a hinted word's text colour from its best similarity.
// Each scale blends theme tokens, evenly spaced from the farthest hints to the closest, so it
// works in light and dark.
type Scale = {
  tokens: string[];
  // By hue (oklch) goes round the colour wheel the short way. Straight across (oklab) keeps to
  // the colours between, but opposites turn grey halfway unless there's a middle token.
  blend: "oklch" | "oklab";
};

const SCALES: Record<HintColours, Scale> = {
  // Through amber.
  "red-green": { tokens: ["--hint-red", "--hint-green"], blend: "oklch" },
  // The middle is chosen, as either way round the wheel passes through red or a rainbow. Its
  // ends stay apart with red-green colour blindness.
  "yellow-purple": {
    tokens: ["--hint-yellow", "--hint-middle-blue", "--hint-purple"],
    blend: "oklab",
  },
  blue: { tokens: ["--hint-blue-far", "--hint-blue-near"], blend: "oklab" },
  grey: { tokens: ["--hint-far", "--hint-near"], blend: "oklch" },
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
  const { tokens, blend } = SCALES[hintColours];
  // The two tokens either side of the position, and how far it is between them.
  const lastPair = tokens.length - 2;
  const pair = Math.min(lastPair, Math.floor(position * (lastPair + 1)));
  const fraction = position * (lastPair + 1) - pair;
  const colour = `color-mix(in ${blend}, var(${tokens[pair + 1]}) ${toPercent(fraction)}, var(${tokens[pair]}))`;
  const farthestOpacity = FARTHEST_OPACITY[dimming];
  const opacity = farthestOpacity + (1 - farthestOpacity) * position;
  return opacity === 1
    ? colour
    : `color-mix(in oklab, ${colour} ${toPercent(opacity)}, transparent)`;
}
