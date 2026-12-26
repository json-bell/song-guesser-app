import { LayoutToken, WordState } from "@/libs/gameTypes";
import { Fragment } from "react";
import HiddenWord from "../hidden-word/hidden-word";

type HiddenTokensProps = {
  tokens: LayoutToken[];
  words: Record<number, WordState>;
  // "h1" for the song title.
  as?: "div" | "h1";
  className?: string;
};

// Renders title or lyric tokens: formatting verbatim, each word as a blank (or its closest
// guess) until revealed. Spaces aren't sent, so one goes between adjacent words.
const HiddenTokens = ({
  tokens,
  words,
  as: Container = "div",
  className,
}: HiddenTokensProps) => {
  return (
    <Container
      style={{ whiteSpace: "pre-wrap" }}
      className={`font-mono ${className ?? ""}`}
    >
      {tokens.map((token, index) => {
        if (token.token_type === "formatting") {
          return <Fragment key={token.token_id}>{token.content}</Fragment>;
        }
        const prefix =
          index !== 0 && tokens[index - 1].token_type === "word" ? " " : "";
        return (
          <Fragment key={token.token_id}>
            {prefix}
            <HiddenWord word={words[token.token_id]} />
          </Fragment>
        );
      })}
    </Container>
  );
};

export default HiddenTokens;
