import { Colour, HintMark, RevealMark } from "./displaySettings";

// Marks (tickets 027 and 034) show the words the shown guess affected. They take no space, so
// text never moves. Set --mark to the colour on the same element.

// Outlines give way to the browser's focus ring.
const OUTLINE =
  "not-focus-visible:outline-1 not-focus-visible:outline-(--mark)";
const UNDERLINE =
  "underline decoration-2 underline-offset-4 decoration-(color:--mark)";

// Already found differs by more than its muted colour.
export const REVEAL_MARK_CLASSES: Record<
  RevealMark,
  { revealed: string; alreadyFound: string }
> = {
  tint: { revealed: "bg-(--mark)/30", alreadyFound: "bg-(--mark)/15" },
  underline: {
    revealed: UNDERLINE,
    alreadyFound: `${UNDERLINE} decoration-dotted`,
  },
  outline: {
    revealed: OUTLINE,
    alreadyFound: `${OUTLINE} not-focus-visible:outline-dotted`,
  },
  off: { revealed: "", alreadyFound: "" },
};

// The box is outlined, but only the guess in it is underlined.
export const HINT_MARK_CLASSES: Record<
  HintMark,
  { box: string; guess: string }
> = {
  underline: { box: "", guess: UNDERLINE },
  outline: {
    box: `${OUTLINE} not-focus-visible:outline-dashed`,
    guess: "",
  },
  off: { box: "", guess: "" },
};

export function revealColour(colour: Colour): string {
  return `var(--close-${colour})`;
}

export function alreadyFoundColour(colour: Colour): string {
  return `color-mix(in oklab, ${revealColour(colour)} 50%, var(--text-muted))`;
}
