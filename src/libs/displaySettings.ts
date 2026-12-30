import { ChoiceValue, readChoice, storedChoice } from "./storedChoice";

// How the game looks (tickets 007, 029 and 034): the options, then the default.
export const THEME = storedChoice(
  "swiftle-theme",
  ["dark", "light", "system"],
  "dark",
);

export const COLOURS = [
  "red",
  "yellow",
  "green",
  "blue",
  "purple",
  "grey",
] as const;
// Hints blend from the far colour to the close one. They can be the same.
export const FAR_COLOUR = storedChoice("swiftle-far-colour", COLOURS, "red");
export const CLOSE_COLOUR = storedChoice(
  "swiftle-close-colour",
  COLOURS,
  "green",
);
export const REVEAL_COLOUR = storedChoice(
  "swiftle-reveal-colour",
  COLOURS,
  "blue",
);
export const DIMMING = storedChoice(
  "swiftle-dimming",
  ["off", "weak", "strong"],
  "weak",
);
// How the words the shown guess affected stand out. No tint for hints: coloured text on a
// coloured box is hard to read.
export const REVEAL_MARK = storedChoice(
  "swiftle-reveal-mark",
  ["underline", "outline", "tint", "off"],
  "underline",
);
export const HINT_MARK = storedChoice(
  "swiftle-hint-mark",
  ["underline", "outline", "off"],
  "underline",
);

// Everything above, for resetting them together.
export const DISPLAY_CHOICES = [
  THEME,
  FAR_COLOUR,
  CLOSE_COLOUR,
  REVEAL_COLOUR,
  DIMMING,
  REVEAL_MARK,
  HINT_MARK,
];

export type Theme = ChoiceValue<typeof THEME>;
export type Colour = (typeof COLOURS)[number];
export type HintColours = { far: Colour; close: Colour };
export type Dimming = ChoiceValue<typeof DIMMING>;
export type RevealMark = ChoiceValue<typeof REVEAL_MARK>;
export type HintMark = ChoiceValue<typeof HINT_MARK>;

// A data attribute on <html>, which globals.css turns into colours. layout.tsx renders the
// default. The other settings are applied per word, in closenessColour.ts and marks.ts.
export function applyTheme() {
  document.documentElement.dataset.theme = readChoice(THEME);
}

// Inlined in <head> so the saved theme applies before the first paint (no flash). Anything that
// isn't an option is ignored, leaving the default.
export const THEME_INIT_SCRIPT = `try{var v=localStorage.getItem(${JSON.stringify(THEME.key)});if(${JSON.stringify(THEME.options)}.indexOf(v)>=0)document.documentElement.dataset.theme=v}catch(e){}`;
