import { describe, expect, it } from "vitest";
import { parseDisplaySetting } from "./displaySettings";

describe("parseDisplaySetting", () => {
  it("keeps a valid option", () => {
    expect(parseDisplaySetting("theme", "system")).toBe("system");
    expect(parseDisplaySetting("outlines", "off")).toBe("off");
  });

  it.each([null, "", "neon", "Light"])("uses the default for %j", (stored) => {
    expect(parseDisplaySetting("theme", stored)).toBe("dark");
    expect(parseDisplaySetting("hintColours", stored)).toBe("red-green");
    expect(parseDisplaySetting("dimming", stored)).toBe("weak");
    expect(parseDisplaySetting("outlines", stored)).toBe("green-purple");
  });
});
