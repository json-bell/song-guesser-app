import { GuessSummary } from "@/libs/guessResults";

type LastGuessSummaryProps = {
  summary: GuessSummary;
};

// What the latest guess changed on the board.
const LastGuessSummary = ({ summary }: LastGuessSummaryProps) => {
  return (
    <span className="text-muted">
      {summary.pieces.join(" ")}: {summary.revealedIds.length} revealed,{" "}
      {summary.hintedIds.length} hinted
    </span>
  );
};

export default LastGuessSummary;
