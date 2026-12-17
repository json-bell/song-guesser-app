// Guess rules, kept in sync with the API (song-guesser-api/app/language/words.py:
// `clean_guess`, `GUESS_PIECE_PATTERN`, `normalise`). The shared cases live in
// guess.test.ts and the API's tests/language/test_words.py: change both together.

// Splits before each inside apostrophe, so later pieces keep their `'` (`can't` → `can`, `'t`).
const PIECE_BOUNDARY = /(?<=[a-z0-9])(?='[a-z0-9])/;

// Accented letters, punctuation, spaces and repeated apostrophes all fail this (MVP).
const VALID_PIECE = /^'?[a-z0-9]+'*$/;

export type ParsedGuess =
  | { kind: "empty" }
  | { kind: "invalid" }
  | { kind: "pieces"; pieces: string[] };

/** Trim, lowercase and plain apostrophes. Accents are left alone, so they're rejected. */
export function cleanGuess(typed: string): string {
  return typed.trim().toLowerCase().replace(/[’‘]/g, "'");
}

/**
 * A typed guess → the pieces to send, one request each. Contractions split the way the
 * lyrics are stored (`can't` → `can`, `'t`); a leading apostrophe stays (`'cause`), trailing
 * ones go. The guess is invalid if any piece fails the shared pattern.
 */
export function parseGuess(typed: string): ParsedGuess {
  const cleaned = cleanGuess(typed);
  if (cleaned === "") return { kind: "empty" };

  const pieces = cleaned.split(PIECE_BOUNDARY);
  if (!pieces.every((piece) => VALID_PIECE.test(piece)))
    return { kind: "invalid" };

  return {
    kind: "pieces",
    pieces: pieces.map((piece) => piece.replace(/'+$/, "")),
  };
}
