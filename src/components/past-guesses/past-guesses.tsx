import { GuessResponse, WordState } from "@/libs/gameTypes";
import { getGuessEffect } from "@/libs/guessResults";
import GuessCounts from "../guess-counts/guess-counts";

type PastGuessesProps = {
  // In the order they were guessed.
  guesses: string[];
  responses: ReadonlyMap<string, GuessResponse>;
  // Saved guesses the API turned down, and why.
  rejections: ReadonlyMap<string, string>;
  // For a saved guess that has no response yet.
  describeMissing: (guess: string) => string;
  words: Record<number, WordState>;
};

// Newest first, numbered in the order guessed, scrolling after about 10 lines.
const PastGuesses = ({
  guesses,
  responses,
  rejections,
  describeMissing,
  words,
}: PastGuessesProps) => {
  const newestFirst = guesses
    .map((guess, index) => ({ guess, number: index + 1 }))
    .reverse();

  const describeGuess = (guess: string) => {
    const response = responses.get(guess);
    return response ? (
      <GuessCounts effect={getGuessEffect(words, [response])} />
    ) : (
      <span className="text-muted">
        {rejections.get(guess) ?? describeMissing(guess)}
      </span>
    );
  };

  return (
    <fieldset className="border-2 border-border bg-surface p-[8px] rounded-[8px]">
      <legend className="px-1">Past guesses ({guesses.length}):</legend>
      {newestFirst.length > 0 && (
        // Focusable so it can be scrolled from the keyboard.
        <ul
          tabIndex={0}
          aria-label="Past guesses, newest first"
          className="max-h-60 overflow-y-auto"
        >
          {newestFirst.map(({ guess, number }) => (
            <li key={guess}>
              {number}. {guess}: {describeGuess(guess)}
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
};

export default PastGuesses;
