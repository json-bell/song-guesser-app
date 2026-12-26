// Hint closeness (ticket 009): a hinted word's text colour from its best similarity.
// A scale maps a similarity (0–1) to a CSS colour. Scales use theme tokens, so they work
// in light and dark.
export type ClosenessScale = (similarity: number) => string;

function clampToUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

// Far hints fade towards the background, close ones stand out.
export const emphasisScale: ClosenessScale = (similarity) => {
  const nearPercent = Math.round(clampToUnit(similarity) * 100);
  return `color-mix(in oklch, var(--hint-near) ${nearPercent}%, var(--hint-far))`;
};

// Red → amber → green → blue as the guess gets closer.
export const hueScale: ClosenessScale = (similarity) => {
  const hue = 25 + clampToUnit(similarity) * 225;
  return `oklch(var(--hint-hue-lightness) 0.15 ${hue.toFixed(0)})`;
};

// The active scale: swap it here. UI v2 makes this a user setting.
const activeScale: ClosenessScale = hueScale;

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

export function closenessColour(similarity: number, range: HintRange): string {
  return activeScale(positionInRange(similarity, range));
}
