import Loading from "../loading/loading";
import { SavedGuessesStatus as Status } from "./use-saved-guesses";

type SavedGuessesStatusProps = {
  missingCount: number;
  status: Status;
};

const countGuesses = (count: number) =>
  `${count} ${count === 1 ? "guess" : "guesses"}`;

// Under the guess box while a resumed game's guesses load, and if any fail. Never in the way
// of guessing.
const SavedGuessesStatus = ({
  missingCount,
  status: { isSending, hasFailed, willRetry, tryNow },
}: SavedGuessesStatusProps) => {
  if (missingCount === 0) return null;
  if (!hasFailed)
    return <Loading label={`Loading ${countGuesses(missingCount)}`} />;
  return (
    <div className="flex flex-wrap items-center gap-2 mb-2">
      <span role="status">
        {`${countGuesses(missingCount)} couldn't be loaded.`}
        {willRetry && !isSending && " Trying again soon."}
      </span>
      <button
        type="button"
        disabled={isSending}
        onClick={tryNow}
        className="border-2 border-border bg-surface rounded-[8px] px-2 py-1 cursor-pointer disabled:cursor-default"
      >
        {isSending ? <Loading label="Trying again" /> : "Try now"}
      </button>
    </div>
  );
};

export default SavedGuessesStatus;
