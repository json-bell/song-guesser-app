import { describe, expect, it } from "vitest";
import { parseDisplaySetting } from "./displaySettings";

describe("parseDisplaySetting", () => {
  it("keeps a valid option", () => {
    expect(parseDisplaySetting("theme", "dark")).toBe("dark");
    expect(parseDisplaySetting("outlines", "off")).toBe("off");
  });

  it.each([null, "", "neon"])("uses the default for %j", (stored) => {
    expect(parseDisplaySetting("theme", stored)).toBe("system");
    expect(parseDisplaySetting("hintColours", stored)).toBe("red-green");
    expect(parseDisplaySetting("dimming", stored)).toBe("off");
    expect(parseDisplaySetting("outlines", stored)).toBe("green-purple");
  });
});
