import {
  describeCause,
  describeFailedGuess,
  isRejected,
  toRequestFailure,
} from "@/libs/apiErrors";
import { GameConfig, GuessResponse } from "@/libs/gameTypes";
import { fetchGuesses } from "@/libs/songs";
import { useRef, useState } from "react";
import useSWR from "swr";

const FIRST_RETRY_MS = 5000;
// Then it's up to the player: retrying forever would keep the free hosting awake.
const MAX_AUTOMATIC_RETRIES = 5;

export type SavedGuessesStatus = {
  // Guesses the API turned down, and why. They aren't sent again.
  rejections: ReadonlyMap<string, string>;
  isSending: boolean;
  // Why the last try failed, such as "internal_error, 500".
  failure: string | undefined;
  willRetry: boolean;
  tryNow: () => void;
};

/**
 * Sends a saved game's guesses again, all in one request. If it fails, nothing is loaded and
 * it's retried on its own, less and less often, and on returning to the tab or reconnecting.
 */
export function useSavedGuesses(
  config: GameConfig,
  savedGuesses: string[],
  onLoaded: (responses: GuessResponse[]) => void,
): SavedGuessesStatus {
  // A key of its own each time, as SWR would otherwise share a request with the last visit.
  const [key] = useState(() => `saved-guesses-${Math.random()}`);
  const hasLoaded = useRef(false);
  const retryTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [rejections, setRejections] = useState<ReadonlyMap<string, string>>(
    new Map(),
  );
  const [willRetry, setWillRetry] = useState(true);

  async function sendAll() {
    // SWR also asks on returning to the tab.
    if (hasLoaded.current) return true;
    const results = await fetchGuesses(config, savedGuesses);
    hasLoaded.current = true;
    onLoaded(results.flatMap((result) => ("error" in result ? [] : [result])));
    setRejections(
      new Map(
        results.flatMap((result) =>
          "error" in result
            ? [[result.guess, describeFailedGuess(result)] as const]
            : [],
        ),
      ),
    );
    return true;
  }

  const { error, isValidating, mutate } = useSWR(
    savedGuesses.length > 0 ? key : null,
    sendAll,
    {
      onErrorRetry: (reason, _key, _config, revalidate, { retryCount }) => {
        // One timer at a time, however the last try was started.
        clearTimeout(retryTimer.current);
        const canRetry =
          retryCount <= MAX_AUTOMATIC_RETRIES &&
          !isRejected(toRequestFailure(reason));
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
    isSending: isValidating,
    failure:
      error === undefined ? undefined : describeCause(toRequestFailure(error)),
    willRetry,
    tryNow: () => void mutate(),
  };
}
