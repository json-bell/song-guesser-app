import { useSyncExternalStore } from "react";
import {
  readChoice,
  saveChoice,
  StoredChoice,
  subscribeToChoices,
} from "./storedChoice";

/**
 * Like useState, but saved in this browser and shared: every component using the same choice
 * updates together.
 */
export function useStoredChoice<Value extends string>(
  choice: StoredChoice<Value>,
): [Value, (value: Value) => void] {
  // The server can't see localStorage, so it renders the default and the client corrects it.
  // (useState would keep the default, or cause a hydration mismatch.)
  const value = useSyncExternalStore(
    subscribeToChoices,
    () => readChoice(choice),
    () => choice.defaultValue,
  );
  return [value, (newValue) => saveChoice(choice, newValue)];
}
