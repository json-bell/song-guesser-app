import { describe, expect, it } from "vitest";
import { describeFailedPiece } from "./apiErrors";

describe("describeFailedPiece", () => {
  it("shows the API's message for a 4xx", () => {
    expect(
      describeFailedPiece("xyzzy", {
        status: 422,
        body: { detail: `"xyzzy" isn't a word we know.`, code: "unknown_word" },
      }),
    ).toBe(`"xyzzy" isn't a word we know.`);
  });

  it("shows the code and status for a server error", () => {
    expect(
      describeFailedPiece("ghost", {
        status: 500,
        body: { detail: "Vocabulary word ...", code: "missing_embedding" },
      }),
    ).toBe(`"ghost" couldn't be checked (missing_embedding, 500).`);
  });

  it("shows the status alone when there's no code", () => {
    // FastAPI's own validation errors: detail is a list, no code
    expect(
      describeFailedPiece("love", { status: 422, body: { detail: [{}] } }),
    ).toBe(`"love" couldn't be checked (422).`);
  });

  it("says so when there was no response", () => {
    expect(describeFailedPiece("love", {})).toBe(
      `"love" couldn't be checked (no response).`,
    );
  });
});
