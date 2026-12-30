"use client";

import { REVEAL_COLOUR, REVEAL_MARK } from "@/libs/displaySettings";
import { GuessEffect } from "@/libs/guessResults";
import { alreadyFoundColour, revealColour } from "@/libs/marks";
import { useStoredChoice } from "@/libs/useStoredChoice";

type GuessCountsProps = {
  effect: GuessEffect;
};

// "3 reveals, 1 hint". Reveals match the marks on their words, and are grey when those are off.
// Hints have no one colour, so their count is plain bold text.
const GuessCounts = ({ effect }: GuessCountsProps) => {
  const [reveal] = useStoredChoice(REVEAL_COLOUR);
  const [revealMark] = useStoredChoice(REVEAL_MARK);
  const isColoured = revealMark !== "off";
  const revealed = effect.revealedIds.length;
  const hinted = effect.hintedIds.length;
  const alreadyFound = effect.alreadyFoundIds.length;

  return (
    <span className="text-muted">
      <span
        className={revealed > 0 ? "font-bold" : ""}
        style={
          revealed > 0 && isColoured
            ? { color: revealColour(reveal) }
            : undefined
        }
      >
        {revealed} {revealed === 1 ? "reveal" : "reveals"}
      </span>
      ,{" "}
      <span className={hinted > 0 ? "text-text font-bold" : ""}>
        {hinted} {hinted === 1 ? "hint" : "hints"}
      </span>
      {alreadyFound > 0 && (
        <>
          ,{" "}
          <span
            style={
              isColoured ? { color: alreadyFoundColour(reveal) } : undefined
            }
          >
            {alreadyFound} already found
          </span>
        </>
      )}
    </span>
  );
};

export default GuessCounts;
