import { SavedGame, SongChoice } from "./savedGames";

export const SONG_CHOICE_LABELS: Record<SongChoice, string> = {
  random: "Random",
  specific: "Chosen song",
};

const countOf = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

/** "4 guesses, 14 reveals, 117 hints" */
export function describeCounts({ guesses, counts }: SavedGame): string {
  return [
    countOf(guesses.length, "guess", "guesses"),
    countOf(counts.lyricWordsRevealed, "reveal"),
    countOf(counts.lyricWordsHinted, "hint"),
  ].join(", ");
}

/** In the device's own time zone and format, so only call it in the browser. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}
