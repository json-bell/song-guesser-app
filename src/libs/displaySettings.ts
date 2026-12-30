import { ChoiceValue, readChoice, storedChoice } from "./storedChoice";

// How the game looks (tickets 007 and 029): the options, then the default.
export const THEME = storedChoice(
  "swiftle-theme",
  ["dark", "light", "system"],
  "dark",
);
export const HINT_COLOURS = storedChoice(
  "swiftle-hint-colours",
  ["red-green", "blue-red", "yellow-purple", "blue", "green", "grey"],
  "red-green",
);
export const DIMMING = storedChoice(
  "swiftle-dimming",
  ["off", "weak", "strong"],
  "weak",
);
export const OUTLINES = storedChoice(
  "swiftle-outlines",
  ["green-purple", "blue-orange", "purple-yellow", "teal-pink", "off"],
  "green-purple",
);

export type Theme = ChoiceValue<typeof THEME>;
export type HintColours = ChoiceValue<typeof HINT_COLOURS>;
export type Dimming = ChoiceValue<typeof DIMMING>;
export type Outlines = ChoiceValue<typeof OUTLINES>;

// These two are data attributes on <html>, which globals.css turns into colours. layout.tsx
// renders their defaults. Hint colours are set per word, in closenessColour.ts.
export function applyDisplayAttributes() {
  const { dataset } = document.documentElement;
  dataset.theme = readChoice(THEME);
  dataset.outlines = readChoice(OUTLINES);
}

// Inlined in <head> so the saved attributes apply before the first paint (no flash). Anything
// that isn't an option is ignored, leaving the default.
export const DISPLAY_INIT_SCRIPT = `try{${JSON.stringify([
  ["theme", THEME.key, THEME.options],
  ["outlines", OUTLINES.key, OUTLINES.options],
])}.forEach(function(s){var v=localStorage.getItem(s[1]);if(s[2].indexOf(v)>=0)document.documentElement.dataset[s[0]]=v})}catch(e){}`;
