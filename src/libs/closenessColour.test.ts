import { describe, expect, it } from "vitest";
import { closenessColour, positionInRange } from "./closenessColour";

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

describe("closenessColour", () => {
  it("blends from the far colour to the close one", () => {
    expect(closenessColour(0.25, { far: "red", close: "green" }, "off")).toBe(
      "color-mix(in oklch, var(--close-green) 25%, var(--far-red))",
    );
    expect(closenessColour(1, { far: "blue", close: "blue" }, "off")).toBe(
      "color-mix(in oklch, var(--close-blue) 100%, var(--far-blue))",
    );
  });

  it("fades far hints most, and leaves the closest at full strength", () => {
    const fadeOf = (position: number) =>
      closenessColour(position, { far: "red", close: "green" }, "strong").match(
        / (\d+%), transparent/,
      )?.[1];
    expect(fadeOf(0)).toBe("50%");
    expect(fadeOf(0.5)).toBe("75%");
    expect(fadeOf(1)).toBeUndefined();
  });
});
