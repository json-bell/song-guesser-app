import { describe, expect, it } from "vitest";
import { LayoutToken } from "./gameTypes";
import { splitIntoLines } from "./tokenLines";

// A string is a formatting token, a number a word of that length.
function layout(...tokens: (string | number)[]): LayoutToken[] {
  return tokens.map((token, token_id) =>
    typeof token === "number"
      ? { token_id, token_type: "word", length: token, content: null }
      : { token_id, token_type: "formatting", length: null, content: token },
  );
}

// Each line as text, with # for a word.
function render(tokens: LayoutToken[]): string[] {
  return splitIntoLines(tokens).map((line) =>
    line.map((part) => (part.kind === "word" ? "#" : part.text)).join(""),
  );
}

describe("splitIntoLines", () => {
  it("puts a space between adjacent words only", () => {
    expect(render(layout(3, 4, "'", 1, ", ", 2))).toEqual(["# #'#, #"]);
  });

  it("splits on line breaks, keeping the punctuation around them", () => {
    expect(render(layout(3, ",\n(", 4, ")\n", 2))).toEqual(["#,", "(#)", "#"]);
  });

  it("keeps a blank line between verses", () => {
    expect(render(layout(3, "\n\n", 4))).toEqual(["#", "", "#"]);
  });
});
