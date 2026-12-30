"use client";

import {
  closenessColour,
  HintRange,
  positionInRange,
} from "@/libs/closenessColour";
import {
  DIMMING,
  HINT_MARK,
  REVEAL_COLOUR,
  REVEAL_MARK,
} from "@/libs/displaySettings";
import { LayoutToken, WordState } from "@/libs/gameTypes";
import { Highlight } from "@/libs/guessResults";
import {
  alreadyFoundColour,
  HINT_MARK_CLASSES,
  REVEAL_MARK_CLASSES,
  revealColour,
} from "@/libs/marks";
import { splitIntoLines } from "@/libs/tokenLines";
import { useHintColours } from "@/libs/useHintColours";
import { useStoredChoice } from "@/libs/useStoredChoice";
import { CSSProperties, Fragment } from "react";

type HiddenTokensProps = {
  tokens: LayoutToken[];
  words: Record<number, WordState>;
  // Words to mark, by token id.
  highlights: Record<number, Highlight>;
  // The game's hint and reveal thresholds for these tokens, which the hint colours span.
  hintRange: HintRange;
  // "h1" for the song title.
  as?: "div" | "h1";
  className?: string;
};

// Renders title or lyric tokens: formatting verbatim, each word as a blank (or its closest
// guess) until revealed. The gap between the song's lines is bigger than between the rows of a
// wrapped one, so line breaks still show on a phone.
const HiddenTokens = ({
  tokens,
  words,
  highlights,
  hintRange,
  as: Container = "div",
  className,
}: HiddenTokensProps) => (
  <Container
    style={{ whiteSpace: "pre-wrap" }}
    className={`font-mono flex flex-col gap-2.5 leading-[2.25] ${className ?? ""}`}
  >
    {splitIntoLines(tokens).map((line, lineIndex) => (
      // min-h gives the empty line between verses its height.
      <span key={lineIndex} className="block min-h-[1em]">
        {line.map((part) =>
          part.kind === "text" ? (
            <Fragment key={`text-${part.tokenId}`}>{part.text}</Fragment>
          ) : (
            <Word
              key={part.tokenId}
              word={words[part.tokenId]}
              highlight={highlights[part.tokenId]}
              hintRange={hintRange}
            />
          ),
        )}
      </span>
    ))}
  </Container>
);

type WordProps = {
  word: WordState;
  highlight?: Highlight;
  hintRange: HintRange;
};

// Shorter than a row of text, so boxes and their marks don't touch the rows around them.
const BOX = "rounded-[4px] leading-snug";
const PADDING = "p-1";

// Every layer of an unrevealed word shares the button's single grid cell.
const CELL = `col-start-1 row-start-1 ${PADDING}`;

function markStyle(colour: string): CSSProperties {
  return { "--mark": colour } as CSSProperties;
}

type WordDisplay = "hidden" | "hinted" | "revealed";

function wordDisplay(word: WordState): WordDisplay {
  if (word.guessIsCorrect) return "revealed";
  return word.closestGuess ? "hinted" : "hidden";
}

// One lyric or title word: blanks until guessed, then the closest guess (coloured by how
// close it is), then the word itself once revealed. Hovering an unrevealed word shows its
// length.
export const Word = ({ word, highlight, hintRange }: WordProps) => {
  const hintColours = useHintColours();
  const [dimming] = useStoredChoice(DIMMING);
  const display = wordDisplay(word);
  const [revealMark] = useStoredChoice(REVEAL_MARK);
  const [reveal] = useStoredChoice(REVEAL_COLOUR);
  const [hintMark] = useStoredChoice(HINT_MARK);

  if (display === "revealed") {
    const alreadyFound = highlight === "alreadyFound";
    const mark = highlight
      ? REVEAL_MARK_CLASSES[revealMark][
          alreadyFound ? "alreadyFound" : "revealed"
        ]
      : "";
    // The same padding as a blank, so revealing a word doesn't shift the line.
    return (
      <button
        className={`${BOX} ${PADDING} ${mark}`}
        style={markStyle(
          alreadyFound ? alreadyFoundColour(reveal) : revealColour(reveal),
        )}
      >
        {word.closestGuess}
      </button>
    );
  }

  const position = positionInRange(word.similarity, hintRange);
  const mark = HINT_MARK_CLASSES[highlight ? hintMark : "off"];

  // One grid cell holding everything, stacked and centred. The blank is always there (invisible
  // under a hint), so a guess shorter than the word doesn't narrow it; a longer one still
  // widens it. Padding sits on each layer so the length overlay covers the whole button.
  return (
    <button
      className={`group inline-grid place-items-center bg-surface-raised ${BOX} ${mark.box}`}
      // The word's own colour, undimmed so far hints' marks still show.
      style={markStyle(closenessColour(position, hintColours, "off"))}
    >
      <span
        aria-hidden={display === "hinted"}
        className={`${CELL} ${display === "hinted" ? "invisible" : "text-muted"}`}
      >
        {"_".repeat(word.len)}
      </span>
      {display === "hinted" && (
        <span
          className={`${CELL} ${mark.guess}`}
          style={{ color: closenessColour(position, hintColours, dimming) }}
        >
          {word.closestGuess}
        </span>
      )}
      <span
        className={
          `${CELL} place-self-stretch grid place-items-center ` +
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

export default HiddenTokens;
