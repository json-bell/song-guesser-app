import { GuessEffect } from "@/libs/guessResults";

type GuessCountsProps = {
  effect: GuessEffect;
};

// "3 revealed, 2 hinted", in the colours of the outlines on the words they count.
const GuessCounts = ({ effect }: GuessCountsProps) => {
  const revealed = effect.revealedIds.length;
  const hinted = effect.hintedIds.length;
  const alreadyFound = effect.alreadyFoundIds.length;

  return (
    <span className="text-muted">
      <span className={revealed > 0 ? "text-mark-revealed font-bold" : ""}>
        {revealed} revealed
      </span>
      ,{" "}
      <span className={hinted > 0 ? "text-mark-hinted font-bold" : ""}>
        {hinted} hinted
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
