import { afterEach, describe, expect, it, vi } from "vitest";
import {
  parseChoice,
  readChoice,
  resetChoices,
  saveChoice,
  storedChoice,
} from "./storedChoice";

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

describe("resetChoices", () => {
  afterEach(() => vi.unstubAllGlobals());

  const other = storedChoice("test-other", ["on", "off"], "on");

  it("goes back to the defaults, leaving other choices alone", () => {
    const saved = new Map<string, string>();
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    });
    saveChoice(size, "large");
    saveChoice(other, "off");
    resetChoices([size]);
    expect(readChoice(size)).toBe("medium");
    expect(readChoice(other)).toBe("off");
  });

  it("works when storage is blocked", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("localStorage", {
      getItem: blocked,
      setItem: blocked,
      removeItem: blocked,
    });
    saveChoice(size, "large");
    expect(readChoice(size)).toBe("large");
    resetChoices([size]);
    expect(readChoice(size)).toBe("medium");
  });
});
