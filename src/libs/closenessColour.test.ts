import { describe, expect, it } from "vitest";
import { positionInRange } from "./closenessColour";

const defaults = { hintAt: 0.4, revealAt: 0.8 };

describe("positionInRange", () => {
  it("spreads the hint range over 0–1", () => {
    expect(positionInRange(0.4, defaults)).toBe(0);
    expect(positionInRange(0.6, defaults)).toBeCloseTo(0.5);
    expect(positionInRange(0.8, defaults)).toBe(1);
  });

  it("clamps similarities outside the range", () => {
    expect(positionInRange(0.1, defaults)).toBe(0);
    expect(positionInRange(0.95, defaults)).toBe(1);
  });

  it("treats an empty or inverted range as the top of the scale", () => {
    expect(positionInRange(0.5, { hintAt: 0.6, revealAt: 0.6 })).toBe(1);
    expect(positionInRange(0.5, { hintAt: 0.7, revealAt: 0.5 })).toBe(1);
  });
});
