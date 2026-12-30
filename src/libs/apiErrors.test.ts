import { describe, expect, it } from "vitest";
import {
  describeFailedGuess,
  describeFailedPiece,
  describeRandomSongFailure,
  describeSongFailure,
  isRejected,
} from "./apiErrors";

describe("describeSongFailure", () => {
  it("says when the song doesn't exist", () => {
    expect(
      describeSongFailure(999, {
        status: 404,
        body: {
          detail: "Song with ID 999 not found.",
          code: "song_not_found",
        },
      }),
    ).toBe("There's no song 999.");
  });

  it("doesn't blame the ID for anything else", () => {
    expect(describeSongFailure(7, {})).toBe(
      "Couldn't load song 7 (no response).",
    );
    expect(
      describeSongFailure(7, { status: 500, body: { code: "internal_error" } }),
    ).toBe("Couldn't load song 7 (internal_error, 500).");
  });
});

describe("describeRandomSongFailure", () => {
  it("shows the cause", () => {
    expect(
      describeRandomSongFailure({ status: 404, body: { code: "no_songs" } }),
    ).toBe("Couldn't pick a random song (no_songs, 404).");
  });
});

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

describe("isRejected", () => {
  it.each([
    [422, true],
    [404, true],
    [408, false],
    [429, false],
    [500, false],
    [undefined, false],
  ])("status %s → %s", (status, expected) => {
    expect(isRejected({ status })).toBe(expected);
  });
});

describe("describeFailedGuess", () => {
  it("shows the API's message, unless the fault is ours", () => {
    const detail = '"xyzzy" isn\'t a word we know.';
    expect(
      describeFailedGuess({
        guess: "xyzzy",
        error: { code: "unknown_word", detail },
      }),
    ).toBe(detail);
    expect(
      describeFailedGuess({
        guess: "ghost",
        error: { code: "missing_embedding", detail: "Run `make embed-words`." },
      }),
    ).toBe('"ghost" couldn\'t be checked (missing_embedding).');
  });
});
