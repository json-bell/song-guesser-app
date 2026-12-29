import { storedChoice } from "./storedChoice";

// Whether the tutorial opens when the site loads.
export const TUTORIAL = storedChoice(
  "swiftle-tutorial",
  ["show", "hide"],
  "show",
);
