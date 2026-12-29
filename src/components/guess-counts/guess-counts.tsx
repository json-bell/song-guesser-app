import { GuessEffect } from "@/libs/guessResults";

type GuessCountsProps = {
  effect: GuessEffect;
};

// "3 reveals, 1 hint", in the colours of the outlines on the words they count.
const GuessCounts = ({ effect }: GuessCountsProps) => {
  const revealed = effect.revealedIds.length;
  const hinted = effect.hintedIds.length;
  const alreadyFound = effect.alreadyFoundIds.length;

  return (
    <span className="text-muted">
      <span className={revealed > 0 ? "text-mark-revealed font-bold" : ""}>
        {revealed} {revealed === 1 ? "reveal" : "reveals"}
      </span>
      ,{" "}
      <span className={hinted > 0 ? "text-mark-hinted font-bold" : ""}>
        {hinted} {hinted === 1 ? "hint" : "hints"}
      </span>
      {alreadyFound > 0 && (
        <>
          ,{" "}
          <span className="text-mark-already-found">
            {alreadyFound} already found
          </span>
        </>
      )}
    </span>
  );
};

export default GuessCounts;
