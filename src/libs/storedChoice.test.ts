import { describe, expect, it } from "vitest";
import { parseChoice, storedChoice } from "./storedChoice";

const size = storedChoice("test-size", ["small", "medium", "large"], "medium");

describe("parseChoice", () => {
  it.each(["small", "medium", "large"])("keeps the option %j", (text) => {
    expect(parseChoice(size, text)).toBe(text);
  });

  it.each([null, "", "huge", "Small", "small "])(
    "uses the default for %j",
    (text) => {
      expect(parseChoice(size, text)).toBe("medium");
    },
  );
});
