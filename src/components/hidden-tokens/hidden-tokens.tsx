import { LayoutToken, WordState } from "@/libs/gameTypes";
import { Fragment } from "react";

type HiddenTokensProps = {
  tokens: LayoutToken[];
  words: Record<number, WordState>;
  className?: string;
};

// Renders title or lyric tokens: formatting verbatim, each word as a blank (or its closest
// guess) until revealed. Spaces aren't sent, so one goes between adjacent words.
const HiddenTokens = ({ tokens, words, className }: HiddenTokensProps) => {
  return (
    <div
      style={{ whiteSpace: "pre-wrap" }}
      className={`font-mono ${className ?? ""}`}
    >
      {tokens.map((token, index) => {
        if (token.token_type === "formatting") {
          return <Fragment key={token.token_id}>{token.content}</Fragment>;
        }
        const prefix =
          index !== 0 && tokens[index - 1].token_type === "word" ? " " : "";
        const word = words[token.token_id];
        return (
          <Fragment key={token.token_id}>
            {prefix}
            <button
              className={
                word.guessIsCorrect
                  ? ""
                  : "relative bg-surface-raised p-[1px] rounded-[4px] group"
              }
            >
              {word.closestGuess || "_".repeat(word.len)}
              {!word.guessIsCorrect && (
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
              )}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
};

export default HiddenTokens;
