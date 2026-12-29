import { GuessEffect } from "@/libs/guessResults";
import GuessCounts from "../guess-counts/guess-counts";

type LastGuessSummaryProps = {
  pieces: string[];
  effect: GuessEffect;
};

// The guess whose words are outlined on the board: the latest, or a repeated one.
const LastGuessSummary = ({ pieces, effect }: LastGuessSummaryProps) => {
  return (
    <span>
      <span className="font-bold">{pieces.join(" ")}</span>:{" "}
      <GuessCounts effect={effect} />
    </span>
  );
};

export default LastGuessSummary;
