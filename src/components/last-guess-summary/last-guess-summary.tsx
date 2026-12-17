import { GuessSummary } from "@/libs/guessResults";

type LastGuessSummaryProps = {
  summary: GuessSummary;
};

// What the latest guess changed on the board.
const LastGuessSummary = ({ summary }: LastGuessSummaryProps) => {
  return (
    <span className="border-2 border-border bg-surface rounded-[8px] px-2 py-1">
      {summary.pieces.join(" ")}: {summary.revealedIds.length} revealed,{" "}
      {summary.hintedIds.length} hinted
    </span>
  );
};

export default LastGuessSummary;
