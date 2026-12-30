import {
  describeCause,
  describeFailedPiece,
  isRejected,
  toRequestFailure,
} from "@/libs/apiErrors";
import { createBatch } from "@/libs/batch";
import { GameConfig, GuessResponse } from "@/libs/gameTypes";
import { fetchGuess } from "@/libs/songs";
import { useRef, useState } from "react";
import useSWR from "swr";

// Responses arriving together are shown together, so the board doesn't flicker.
const PAINT_EVERY_MS = 500;

const FIRST_RETRY_MS = 5000;
// Then it's up to the player: retrying forever would keep the free hosting awake.
const MAX_AUTOMATIC_RETRIES = 5;

export type SavedGuessesStatus = {
  // Guesses the API turned down, and why. They aren't sent again.
  rejections: ReadonlyMap<string, string>;
  // Why each guess failed the last time it was sent, such as "internal_error, 500".
  failures: ReadonlyMap<string, string>;
  isSending: boolean;
  hasFailed: boolean;
  willRetry: boolean;
  tryNow: () => void;
};

/**
 * Sends a saved game's guesses again, all at once. Failed ones are retried on their own, less
 * and less often, and on returning to the tab or reconnecting. One SWR call covers the whole
 * list, sending only what's still missing.
 */
export function useSavedGuesses(
  config: GameConfig,
  savedGuesses: string[],
  onLoaded: (responses: GuessResponse[]) => void,
): SavedGuessesStatus {
  // A key of its own each time, as SWR would otherwise share a request with the last visit.
  const [key] = useState(() => `saved-guesses-${Math.random()}`);
  const answered = useRef(new Set<string>());
  const retryTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [rejections, setRejections] = useState<ReadonlyMap<string, string>>(
    new Map(),
  );
  const [failures, setFailures] = useState<ReadonlyMap<string, string>>(
    new Map(),
  );
  const [willRetry, setWillRetry] = useState(true);

  async function sendMissing() {
    const batch = createBatch(onLoaded, PAINT_EVERY_MS);
    const missing = savedGuesses.filter(
      (guess) => !answered.current.has(guess),
    );
    const outcomes = await Promise.all(
      missing.map(async (guess) => {
        try {
          batch.add(await fetchGuess(config, guess));
          answered.current.add(guess);
          return true;
        } catch (reason) {
          const failure = toRequestFailure(reason);
          if (!isRejected(failure)) {
            setFailures((curr) =>
              new Map(curr).set(guess, describeCause(failure)),
            );
            return false;
          }
          answered.current.add(guess);
          setRejections((curr) =>
            new Map(curr).set(guess, describeFailedPiece(guess, failure)),
          );
          return true;
        }
      }),
    );
    batch.flush();
    // Failing is what makes SWR try again.
    if (outcomes.includes(false)) throw new Error("Some guesses are missing");
    return true;
  }

  const { error, isValidating, mutate } = useSWR(
    savedGuesses.length > 0 ? key : null,
    sendMissing,
    {
      onErrorRetry: (_error, _key, _config, revalidate, { retryCount }) => {
        // One timer at a time, however the last try was started.
        clearTimeout(retryTimer.current);
        const canRetry = retryCount <= MAX_AUTOMATIC_RETRIES;
        setWillRetry(canRetry);
        if (canRetry)
          retryTimer.current = setTimeout(
            () => revalidate({ retryCount }),
            FIRST_RETRY_MS * 2 ** (retryCount - 1),
          );
      },
    },
  );

  return {
    rejections,
    failures,
    isSending: isValidating,
    hasFailed: error !== undefined,
    willRetry,
    tryNow: () => void mutate(),
  };
}
