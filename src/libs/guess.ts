// Guess rules, kept in sync with the API's `normalise` and `split_word`
// (song-guesser-api/app/language/words.py). The shared cases live in guess.test.ts and the
// API's tests/language/test_words.py: change both together.

// Splits before each inside apostrophe, so later pieces keep their `'` (`can't` → `can`, `'t`).
const PIECE_BOUNDARY = /(?<=[a-z0-9])(?='[a-z0-9])/;

/** One word or piece → its key: lowercase, `’` → `'`, only `[a-z0-9']`, no trailing `'`. */
export function normaliseGuess(text: string): string {
  return text
    .replace(/’/g, "'")
    .toLowerCase()
    .replace(/[^a-z0-9']/g, "")
    .replace(/'+$/, "");
}

/**
 * A typed guess → the pieces to send, one request each. Contractions split the way the
 * lyrics are stored (`can't` → `can`, `'t`); a leading apostrophe stays (`'cause`).
 */
export function splitGuess(typed: string): string[] {
  const normalised = normaliseGuess(typed);
  return normalised === "" ? [] : normalised.split(PIECE_BOUNDARY);
}
