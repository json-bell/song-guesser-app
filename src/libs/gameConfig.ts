import { DEFAULT_DIFFICULTY, DIFFICULTY_KEYS } from "@/libs/difficulty";
import { Difficulty, GameConfig } from "@/libs/gameTypes";

// A game's URL holds its whole config: /game/<songId>?<the four thresholds>.

// What /new-game starts from. No song ID means a random song.
export type NewGameConfig = { songId: number | null; difficulty: Difficulty };

type SearchParams = { [key: string]: string | string[] | undefined };

function difficultyQuery(difficulty: Difficulty): string {
  return new URLSearchParams(
    DIFFICULTY_KEYS.map((key) => [key, `${difficulty[key]}`]),
  ).toString();
}

export function gameUrl({ songId, difficulty }: GameConfig): string {
  return `/game/${songId}?${difficultyQuery(difficulty)}`;
}

/** Without a song ID, the form starts on a random song. */
export function newGameUrl(difficulty: Difficulty, songId?: number): string {
  const song = songId === undefined ? "" : `songId=${songId}&`;
  return `/new-game?${song}${difficultyQuery(difficulty)}`;
}

export function dailyUrl(difficulty: Difficulty): string {
  return `/daily?${difficultyQuery(difficulty)}`;
}

const MAX_SONG_ID_DIGITS = 9;

/** Only digits can be typed or pasted into the song ID box. */
export function cleanSongIdInput(text: string): string {
  return text.replace(/\D/g, "").slice(0, MAX_SONG_ID_DIGITS);
}

function parseSongId(value: string | string[] | undefined): number | null {
  const songId = Number(value);
  return typeof value === "string" && Number.isInteger(songId) && songId > 0
    ? songId
    : null;
}

// A missing threshold uses its default; one that's present must be a number from 0 to 1.
function parseDifficulty(searchParams: SearchParams): Difficulty | null {
  const difficulty = { ...DEFAULT_DIFFICULTY };
  for (const key of DIFFICULTY_KEYS) {
    const value = searchParams[key];
    if (value === undefined) continue;
    const threshold = Number(value);
    if (
      typeof value !== "string" ||
      value === "" ||
      !(threshold >= 0 && threshold <= 1)
    ) {
      return null;
    }
    difficulty[key] = threshold;
  }
  return difficulty;
}

/** Strict: null if anything in a /game URL is invalid. */
export function parseGameConfig(
  songIdParam: string,
  searchParams: SearchParams,
): GameConfig | null {
  const songId = parseSongId(songIdParam);
  const difficulty = parseDifficulty(searchParams);
  return songId && difficulty ? { songId, difficulty } : null;
}

/** Lenient: /new-game pre-fills what it can and falls back to defaults. */
export function parseNewGameConfig(searchParams: SearchParams): NewGameConfig {
  return {
    songId: parseSongId(searchParams.songId),
    difficulty: parseDifficulty(searchParams) ?? DEFAULT_DIFFICULTY,
  };
}
