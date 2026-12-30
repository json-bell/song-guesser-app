import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COLOURS } from "./displaySettings";

const css = readFileSync(
  new URL("../app/globals.css", import.meta.url),
  "utf8",
);

describe("COLOURS", () => {
  // Light, dark by choice and dark by system. A missing token would show as no colour at all.
  it.each(COLOURS)("%s has a far and a close token in every theme", (name) => {
    for (const strength of ["far", "close"])
      expect(css.split(`--${strength}-${name}:`)).toHaveLength(4);
  });
});
