import { DIFFICULTY_KEYS } from "./difficulty";
import { gameUrl } from "./gameConfig";
import { GameProgress, getGameProgress } from "./gameStats";
import { Difficulty, GameConfig, GameStartResponse } from "./gameTypes";

// Every game is saved in this browser from the moment it's created, one localStorage entry per
// attempt. Only the guesses are needed to rebuild it; the counts and title are for the list.
// Each field is explained in the workspace's docs/tickets/031-saved-games/README.md.

const SONG_CHOICES = ["daily", "random", "specific"] as const;
export type SongChoice = (typeof SONG_CHOICES)[number];

// How the song was picked when the game was created. A daily keeps its day, in UTC ("2026-12-30").
export type SongSource =
  | { songChoice: "daily"; dailyDate: string }
  | { songChoice: Exclude<SongChoice, "daily"> };

export type SavedGame = GameConfig &
  GameProgress &
  SongSource & {
    version: 1;
    // Tells attempts at the same song and difficulty apart. Never in a link.
    id: string;
    // Both ISO, in UTC. createdAt is only for show; updatedAt decides which attempt a link opens.
    createdAt: string;
    updatedAt: string;
    // The pieces sent to the API, in order.
    guesses: string[];
  };

const KEY_PREFIX = "swiftle-game-";
const CHANGE_EVENT = "swiftle-saved-games-change";

// Attempts created or resumed since the page loaded, so the player isn't asked again.
const openedIds = new Set<string>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDate(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function isSongSource(value: Record<string, unknown>): boolean {
  return value.songChoice === "daily"
    ? typeof value.dailyDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value.dailyDate) &&
        isDate(value.dailyDate)
    : SONG_CHOICES.some((choice) => choice === value.songChoice);
}

function isDifficulty(value: unknown): value is Difficulty {
  return (
    isRecord(value) &&
    DIFFICULTY_KEYS.every((key) => {
      const threshold = value[key];
      return typeof threshold === "number" && threshold >= 0 && threshold <= 1;
    })
  );
}

function isSavedGame(value: unknown): value is SavedGame {
  if (!isRecord(value)) return false;
  const { counts, title, guesses } = value;
  return (
    value.version === 1 &&
    typeof value.id === "string" &&
    Number.isInteger(value.songId) &&
    isDifficulty(value.difficulty) &&
    isSongSource(value) &&
    isDate(value.createdAt) &&
    isDate(value.updatedAt) &&
    Array.isArray(guesses) &&
    guesses.every((guess) => typeof guess === "string") &&
    isRecord(counts) &&
    (counts.guessesToWin === null || Number.isInteger(counts.guessesToWin)) &&
    Number.isInteger(counts.lyricWordsRevealed) &&
    Number.isInteger(counts.lyricWordsHinted) &&
    Number.isInteger(counts.lyricWordsTotal) &&
    isRecord(title) &&
    typeof title.hidden === "string" &&
    typeof title.uncovered === "string"
  );
}

/** null for anything that isn't a saved game this version understands. */
export function parseSavedGame(text: string | null): SavedGame | null {
  if (text === null) return null;
  try {
    const value: unknown = JSON.parse(text);
    return isSavedGame(value) ? value : null;
  } catch {
    return null;
  }
}

function savedKeys(): string[] {
  return Object.keys(localStorage).filter((key) => key.startsWith(KEY_PREFIX));
}

function readGame(id: string): SavedGame | null {
  try {
    return parseSavedGame(localStorage.getItem(KEY_PREFIX + id));
  } catch {
    return null;
  }
}

// Storage can be blocked or full. The game carries on without it.
function writeGame(game: SavedGame) {
  try {
    localStorage.setItem(KEY_PREFIX + game.id, JSON.stringify(game));
  } catch (reason) {
    console.error("Couldn't save the game:", reason);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Last played first. Entries that can't be read are left out. */
export function parseSavedGames(texts: (string | null)[]): SavedGame[] {
  return texts
    .flatMap((text) => parseSavedGame(text) ?? [])
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

function readSavedTexts(): (string | null)[] {
  try {
    return savedKeys().map((key) => localStorage.getItem(key));
  } catch {
    return [];
  }
}

/** The attempt a game's link opens: the last played at that song and difficulty. */
export function findSavedGame(config: GameConfig): SavedGame | null {
  const url = gameUrl(config);
  return (
    parseSavedGames(readSavedTexts()).find((game) => gameUrl(game) === url) ??
    null
  );
}

// Not crypto.randomUUID, which is missing when testing on a phone over plain http.
function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function createSavedGame(
  { songId, difficulty }: GameConfig,
  source: SongSource,
  song: GameStartResponse,
): SavedGame {
  const now = new Date().toISOString();
  const game: SavedGame = {
    version: 1,
    id: newId(),
    songId,
    difficulty,
    ...source,
    createdAt: now,
    updatedAt: now,
    guesses: [],
    ...getGameProgress(song, [], new Map()),
  };
  openedIds.add(game.id);
  writeGame(game);
  return game;
}

/** Makes it the attempt its link opens, and stops the player being asked about it. */
export function resumeSavedGame(game: SavedGame) {
  openedIds.add(game.id);
  writeGame({ ...game, updatedAt: new Date().toISOString() });
}

/** True for a game with guesses that hasn't been created or resumed since the page loaded. */
export function shouldAskToResume(game: SavedGame): boolean {
  return game.guesses.length > 0 && !openedIds.has(game.id);
}

/** Loading a game's guesses again isn't playing it, so only a new guess changes updatedAt. */
export function withProgress(
  saved: SavedGame,
  guesses: string[],
  progress: GameProgress,
  now: string,
): SavedGame {
  // Another tab may have added guesses to the same attempt.
  const newGuesses = guesses.filter((guess) => !saved.guesses.includes(guess));
  return {
    ...saved,
    ...progress,
    guesses: [...saved.guesses, ...newGuesses],
    updatedAt: newGuesses.length > 0 ? now : saved.updatedAt,
  };
}

export function saveProgress(
  game: SavedGame,
  guesses: string[],
  progress: GameProgress,
) {
  openedIds.add(game.id);
  // The saved copy is gone if past games were cleared in another tab: this puts it back.
  const saved = readGame(game.id) ?? game;
  writeGame(withProgress(saved, guesses, progress, new Date().toISOString()));
}

export function clearSavedGame(id: string) {
  try {
    localStorage.removeItem(KEY_PREFIX + id);
  } catch (reason) {
    console.error("Couldn't clear the saved game:", reason);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function clearSavedGames() {
  try {
    savedKeys().forEach((key) => localStorage.removeItem(key));
  } catch (reason) {
    console.error("Couldn't clear the saved games:", reason);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Every saved game as one string, so React can tell when any of them changes. */
export function savedGamesSnapshot(): string {
  return JSON.stringify(readSavedTexts());
}

export function parseSnapshot(snapshot: string): SavedGame[] {
  return parseSavedGames(JSON.parse(snapshot));
}

/** Calls back when any saved game changes, here or in another tab. Returns the unsubscribe. */
export function subscribeToSavedGames(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
