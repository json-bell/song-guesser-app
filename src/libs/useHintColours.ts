import { CLOSE_COLOUR, FAR_COLOUR, HintColours } from "./displaySettings";
import { useStoredChoice } from "./useStoredChoice";

export function useHintColours(): HintColours {
  const [far] = useStoredChoice(FAR_COLOUR);
  const [close] = useStoredChoice(CLOSE_COLOUR);
  return { far, close };
}
