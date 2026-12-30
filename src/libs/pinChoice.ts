import { storedChoice } from "./storedChoice";

// Whether the guess box stays on screen while the song scrolls.
export const PIN_GUESS_BOX = storedChoice(
  "swiftle-pin-guess-box",
  ["on", "off"],
  "on",
);
