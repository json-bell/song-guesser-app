import { GuessResponse, WordState } from "@/libs/gameTypes";
import { getGuessEffect } from "@/libs/guessResults";
import GuessCounts from "../guess-counts/guess-counts";

type PastGuessesProps = {
  // In the order they were guessed.
  responses: GuessResponse[];
  words: Record<number, WordState>;
};

// Newest first, numbered in the order guessed, scrolling after about 10 lines.
const PastGuesses = ({ responses, words }: PastGuessesProps) => {
  const newestFirst = responses
    .map((response, index) => ({ response, number: index + 1 }))
    .reverse();

  return (
    <fieldset className="border-2 border-border bg-surface p-[8px] rounded-[8px]">
      <legend className="px-1">Past guesses ({responses.length}):</legend>
      {newestFirst.length > 0 && (
        // Focusable so it can be scrolled from the keyboard.
        <ul
          tabIndex={0}
          aria-label="Past guesses, newest first"
          className="max-h-60 overflow-y-auto"
        >
          {newestFirst.map(({ response, number }) => (
            <li key={response.guess}>
              {number}. {response.guess}:{" "}
              <GuessCounts effect={getGuessEffect(words, [response])} />
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
};

export default PastGuesses;
