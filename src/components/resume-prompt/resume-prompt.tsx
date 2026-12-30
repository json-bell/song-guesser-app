import { describeCounts, formatDate } from "@/libs/describeSavedGame";
import { SavedGame } from "@/libs/savedGames";
import Link from "next/link";
import { useId } from "react";

type ResumePromptProps = {
  game: SavedGame;
  onResume: () => void;
  onStartAgain: () => void;
};

const BUTTON =
  "border-2 border-border bg-surface rounded-[8px] px-3 py-1 cursor-pointer hover:bg-surface-raised";

// Where the guess box goes, until the player chooses. Part of the page rather than a modal, so
// it can't be dismissed, and nothing is revealed by accident.
const ResumePrompt = ({ game, onResume, onStartAgain }: ResumePromptProps) => {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 my-2 border-2 border-border bg-surface p-4 rounded-[8px]"
    >
      <h2 id={titleId} className="text-lg font-bold">
        You&apos;ve already played this game
      </h2>
      <p>
        {describeCounts(game)}. Last played {formatDate(game.updatedAt)}.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onResume}
          className="border-2 border-accent bg-accent text-accent-contrast rounded-[8px] px-3 py-1 cursor-pointer"
        >
          Resume
        </button>
        <button type="button" onClick={onStartAgain} className={BUTTON}>
          Start again
        </button>
        <Link href="/past-games" className={BUTTON}>
          View past games
        </Link>
      </div>
    </section>
  );
};

export default ResumePrompt;
