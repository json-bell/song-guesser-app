import { useMemo, useSyncExternalStore } from "react";
import { isTodaysDaily, todayUtc } from "./daily";
import {
  parseSnapshot,
  SavedGame,
  savedGamesSnapshot,
  subscribeToSavedGames,
} from "./savedGames";

/** Every game saved in this browser, last played first. null until the browser takes over, as the
 * server can't see localStorage. */
export function useSavedGames(): SavedGame[] | null {
  const snapshot = useSyncExternalStore(
    subscribeToSavedGames,
    savedGamesSnapshot,
    () => null,
  );
  return useMemo(
    () => (snapshot === null ? null : parseSnapshot(snapshot)),
    [snapshot],
  );
}

/** The daily games started today. Goes by this device's clock, so it doesn't wait for the API. */
export function useTodaysGames(): SavedGame[] {
  const today = todayUtc();
  return (useSavedGames() ?? []).filter((game) => isTodaysDaily(game, today));
}
