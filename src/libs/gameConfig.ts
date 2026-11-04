import { DEFAULT_DIFFICULTY, Difficulty, GameConfig } from "@/libs/gameTypes";

// A game's URL holds its whole config: /game/<songId>?<the four thresholds>.

export const DEFAULT_SONG_ID = 7;

// Hard-coded until the API can pick a song itself (planned with the daily song).
export const SONG_COUNT = 220;

export function randomSongId(): number {
  return Math.floor(Math.random() * SONG_COUNT) + 1;
}

type SearchParams = { [key: string]: string | string[] | undefined };

const DIFFICULTY_KEYS = Object.keys(DEFAULT_DIFFICULTY) as (keyof Difficulty)[];

function difficultyQuery(difficulty: Difficulty): string {
  return new URLSearchParams(
    DIFFICULTY_KEYS.map((key) => [key, `${difficulty[key]}`]),
  ).toString();
}

export function gameUrl({ songId, difficulty }: GameConfig): string {
  return `/game/${songId}?${difficultyQuery(difficulty)}`;
}

export function newGameUrl({ songId, difficulty }: GameConfig): string {
  return `/new-game?songId=${songId}&${difficultyQuery(difficulty)}`;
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
export function parseNewGameConfig(searchParams: SearchParams): GameConfig {
  return {
    songId: parseSongId(searchParams.songId) ?? DEFAULT_SONG_ID,
    difficulty: parseDifficulty(searchParams) ?? DEFAULT_DIFFICULTY,
  };
}
