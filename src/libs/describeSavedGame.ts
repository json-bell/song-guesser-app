import { SavedGame } from "./savedGames";

/** A daily's day: "30 December", with the year if it isn't this one. Only in the browser. */
export function formatDailyDate(date: string, now = new Date()): string {
  const isThisYear = date.startsWith(`${now.getUTCFullYear()}-`);
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: isThisYear ? undefined : "numeric",
    // It's a UTC day, so another time zone could show the day before.
    timeZone: "UTC",
  }).format(new Date(date));
}

/** "Daily · 30 December", "Random" or "Chosen song" */
export function describeSongChoice(game: SavedGame): string {
  if (game.songChoice === "daily")
    return `Daily · ${formatDailyDate(game.dailyDate)}`;
  return game.songChoice === "random" ? "Random" : "Chosen song";
}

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
