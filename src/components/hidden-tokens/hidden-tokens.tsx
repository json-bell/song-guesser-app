import { closenessColour, HintRange } from "@/libs/closenessColour";
import { LayoutToken, WordState } from "@/libs/gameTypes";
import { Highlight } from "@/libs/guessResults";

type HiddenTokensProps = {
  tokens: LayoutToken[];
  words: Record<number, WordState>;
  // Words to outline, by token id.
  highlights: Record<number, Highlight>;
  // The game's hint and reveal thresholds for these tokens, which the hint colours span.
  hintRange: HintRange;
  // "h1" for the song title.
  as?: "div" | "h1";
  className?: string;
};

// Renders title or lyric tokens: formatting verbatim, each word as a blank (or its closest
// guess) until revealed.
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
    className={`font-mono ${className ?? ""}`}
  >
    {tokens.map((token, index) => (
      <Token
        key={token.token_id}
        token={token}
        word={words[token.token_id]}
        highlight={highlights[token.token_id]}
        hintRange={hintRange}
        followsWord={index > 0 && tokens[index - 1].token_type === "word"}
      />
    ))}
  </Container>
);

type TokenProps = {
  token: LayoutToken;
  // Undefined for formatting tokens.
  word: WordState | undefined;
  highlight: Highlight | undefined;
  hintRange: HintRange;
  followsWord: boolean;
};

// Spaces aren't sent, so a word straight after another word gets one in front.
const Token = ({
  token,
  word,
  highlight,
  hintRange,
  followsWord,
}: TokenProps) => {
  if (token.token_type === "formatting" || !word) return <>{token.content}</>;
  return (
    <>
      {followsWord && " "}
      <Word word={word} highlight={highlight} hintRange={hintRange} />
    </>
  );
};

type WordProps = {
  word: WordState;
  highlight: Highlight | undefined;
  hintRange: HintRange;
};

// Outlines take no space, so text never moves. Each differs by more than its colour, and
// gives way to the browser's focus ring.
const OUTLINES: Record<Highlight, string> = {
  revealed:
    "not-focus-visible:outline-2 not-focus-visible:outline-mark-revealed",
  hinted:
    "not-focus-visible:outline-2 not-focus-visible:outline-dashed not-focus-visible:outline-mark-hinted",
  alreadyFound:
    "not-focus-visible:outline-1 not-focus-visible:outline-mark-already-found",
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
const Word = ({ word, highlight, hintRange }: WordProps) => {
  const display = wordDisplay(word);
  const outline = highlight ? OUTLINES[highlight] : "";

  if (display === "revealed") {
    // The same padding as a blank, so revealing a word doesn't shift the line.
    return (
      <button className={`px-1 py-0.5 rounded-[4px] ${outline}`}>
        {word.closestGuess}
      </button>
    );
  }

  // One grid cell holding everything, stacked and centred. The blank is always there (invisible
  // under a hint), so a guess shorter than the word doesn't narrow it; a longer one still
  // widens it. Padding sits on each layer so the length overlay covers the whole button.
  return (
    <button
      className={`group inline-grid place-items-center rounded-[4px] bg-surface-raised ${outline}`}
    >
      <span
        aria-hidden={display === "hinted"}
        className={`${CELL} px-1 py-0.5 ${display === "hinted" ? "invisible" : "text-muted"}`}
      >
        {"_".repeat(word.len)}
      </span>
      {display === "hinted" && (
        <span
          className={`${CELL} px-1 py-0.5`}
          style={{ color: closenessColour(word.similarity, hintRange) }}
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

export default HiddenTokens;
