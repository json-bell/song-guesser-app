import { closenessColour } from "@/libs/closenessColour";
import { WordState } from "@/libs/gameTypes";

type HiddenWordProps = {
  word: WordState;
};

type WordDisplay = "hidden" | "hinted" | "revealed";

function wordDisplay(word: WordState): WordDisplay {
  if (word.guessIsCorrect) return "revealed";
  return word.closestGuess ? "hinted" : "hidden";
}

// One lyric or title word: blanks until guessed, then the closest guess (coloured by how
// close it is), then the word itself once revealed. Hovering an unrevealed word shows its
// length.
const HiddenWord = ({ word }: HiddenWordProps) => {
  const display = wordDisplay(word);

  if (display === "revealed") {
    // The same padding as a blank, so revealing a word doesn't shift the line.
    return (
      <button className="px-1 py-0.5 rounded-[4px]">{word.closestGuess}</button>
    );
  }

  return (
    <button
      className={`relative group px-1 py-0.5 rounded-[4px] bg-surface-raised ${display === "hidden" ? "text-muted" : ""}`}
    >
      {display === "hinted" ? (
        <span style={{ color: closenessColour(word.similarity) }}>
          {word.closestGuess}
        </span>
      ) : (
        "_".repeat(word.len)
      )}
      <span
        className={
          "text-center absolute inset-0 bg-surface rounded-[4px] " +
          "opacity-0 transition-opacity ease-in-out duration-3000 " +
          "group-hover:opacity-100 group-active:opacity-100 group-hover:duration-100 group-active:duration-0"
        }
      >
        {/* {word.closestGuess &&
          word.similarity &&
          Math.floor(word.similarity * 100) / 100} */}
        {word.len}
      </span>
    </button>
  );
};

export default HiddenWord;
