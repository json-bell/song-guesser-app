import { SavedGame, SongSource } from "./savedGames";

/** Today in UTC, as the API writes it ("2026-12-30"). The daily song changes at midnight UTC. */
export function todayUtc(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function isTodaysDaily(game: SavedGame, today = todayUtc()): boolean {
  return game.songChoice === "daily" && game.dailyDate === today;
}

/** A new attempt from an old one. It's only a daily if it starts on the day itself. */
export function sourceForStartingAgain(
  game: SavedGame,
  today = todayUtc(),
): SongSource {
  return game.songChoice === "daily" && game.dailyDate === today
    ? { songChoice: "daily", dailyDate: game.dailyDate }
    : { songChoice: "specific" };
}
