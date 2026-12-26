import { closenessColour } from "@/libs/closenessColour";
import { WordState } from "@/libs/gameTypes";

type HiddenWordProps = {
  word: WordState;
};

// Every layer of an unrevealed word shares the button's single grid cell.
const CELL = "col-start-1 row-start-1";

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

  // One grid cell holding everything, stacked and centred. The blank is always there (invisible
  // under a hint), so a guess shorter than the word doesn't narrow it; a longer one still
  // widens it. Padding sits on each layer so the length overlay covers the whole button.
  return (
    <button className="group inline-grid place-items-center rounded-[4px] bg-surface-raised">
      <span
        aria-hidden={display === "hinted"}
        className={`${CELL} px-1 py-0.5 ${display === "hinted" ? "invisible" : "text-muted"}`}
      >
        {"_".repeat(word.len)}
      </span>
      {display === "hinted" && (
        <span
          className={`${CELL} px-1 py-0.5`}
          style={{ color: closenessColour(word.similarity) }}
        >
          {word.closestGuess}
        </span>
      )}
      <span
        className={
          `${CELL} place-self-stretch grid place-items-center px-1 py-0.5 ` +
          "bg-surface rounded-[4px] " +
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
