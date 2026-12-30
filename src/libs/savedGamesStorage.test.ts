import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PRESETS } from "./difficulty";
import { GameStartResponse } from "./gameTypes";

// Which attempt a link opens, and when the player is asked first. Vitest has no browser, so
// localStorage is a stand-in.

const song: GameStartResponse = {
  song_id: 15,
  title_tokens: [{ token_id: 1, token_type: "word", length: 8, content: null }],
  tokens: [{ token_id: 2, token_type: "word", length: 3, content: null }],
};
const medium = { songId: 15, difficulty: PRESETS.Medium };
const hard = { songId: 15, difficulty: PRESETS.Hard };

function fakeStorage(): Storage {
  const methods = {
    getItem: (key: string) => storage[key] ?? null,
    setItem: (key: string, value: string) => void (storage[key] = value),
    removeItem: (key: string) => void delete storage[key],
  };
  // On the prototype, so Object.keys() lists only what's stored, as in a browser.
  const storage: Record<string, string> = Object.create(methods);
  return storage as unknown as Storage;
}

// What's been opened is kept in memory, so a fresh copy of the module is a page reload.
async function loadPage() {
  vi.resetModules();
  const [saved, stats] = await Promise.all([
    import("./savedGames"),
    import("./gameStats"),
  ]);
  const guess = (
    game: ReturnType<typeof saved.createSavedGame>,
    ...guesses: string[]
  ) =>
    saved.saveProgress(
      game,
      guesses,
      stats.getGameProgress(song, guesses, new Map()),
    );
  return { ...saved, guess };
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-30T14:00:00Z") });
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("localStorage", fakeStorage());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const aMinuteLater = () => void vi.advanceTimersByTime(60_000);

describe("which attempt a link opens", () => {
  it("is the same one after a reload, with its guesses", async () => {
    const page = await loadPage();
    const game = page.createSavedGame(medium, { songChoice: "random" }, song);
    page.guess(game, "love", "you");

    const saved = (await loadPage()).findSavedGame(medium);
    expect(saved).toMatchObject({
      id: game.id,
      songChoice: "random",
      guesses: ["love", "you"],
    });
  });

  it("is a new attempt from the moment it's created, before any guess", async () => {
    const page = await loadPage();
    page.guess(
      page.createSavedGame(medium, { songChoice: "random" }, song),
      "love",
    );
    aMinuteLater();
    const again = page.createSavedGame(
      medium,
      { songChoice: "specific" },
      song,
    );

    expect((await loadPage()).findSavedGame(medium)?.id).toBe(again.id);
  });

  it("is an older attempt once that's resumed", async () => {
    const page = await loadPage();
    const older = page.createSavedGame(medium, { songChoice: "random" }, song);
    aMinuteLater();
    page.createSavedGame(medium, { songChoice: "specific" }, song);
    aMinuteLater();
    page.resumeSavedGame(older);

    const saved = (await loadPage()).findSavedGame(medium);
    expect(saved?.id).toBe(older.id);
    expect(saved?.createdAt).toBe(older.createdAt);
  });

  it("never crosses songs or difficulties", async () => {
    const page = await loadPage();
    page.createSavedGame(medium, { songChoice: "random" }, song);
    expect(page.findSavedGame(hard)).toBeNull();
    expect(page.findSavedGame({ ...medium, songId: 16 })).toBeNull();
  });
});

describe("asking before resuming", () => {
  it("asks after a reload, once there are guesses", async () => {
    const page = await loadPage();
    const game = page.createSavedGame(medium, { songChoice: "random" }, song);
    const reopened = await loadPage();
    expect(reopened.shouldAskToResume(game)).toBe(false);
    expect(reopened.shouldAskToResume({ ...game, guesses: ["love"] })).toBe(
      true,
    );
  });

  it("doesn't ask about a game already opened since the page loaded", async () => {
    const page = await loadPage();
    const game = page.createSavedGame(medium, { songChoice: "random" }, song);
    page.guess(game, "love");
    const saved = page.findSavedGame(medium)!;
    expect(page.shouldAskToResume(saved)).toBe(false);

    const reopened = await loadPage();
    reopened.resumeSavedGame(saved);
    expect(reopened.shouldAskToResume(saved)).toBe(false);
  });
});

describe("clearing one game", () => {
  it("leaves the others, and its link opens the attempt before it", async () => {
    const page = await loadPage();
    const older = page.createSavedGame(medium, { songChoice: "random" }, song);
    aMinuteLater();
    const newer = page.createSavedGame(medium, { songChoice: "random" }, song);
    expect(page.findSavedGame(medium)?.id).toBe(newer.id);

    page.clearSavedGame(newer.id);

    expect(page.findSavedGame(medium)?.id).toBe(older.id);
  });
});

describe("clearing and failing", () => {
  it("clears every game and leaves the settings", async () => {
    const page = await loadPage();
    localStorage.setItem("swiftle-theme", "light");
    page.createSavedGame(medium, { songChoice: "random" }, song);
    page.createSavedGame(hard, { songChoice: "random" }, song);
    page.clearSavedGames();
    expect(Object.keys(localStorage)).toEqual(["swiftle-theme"]);
  });

  it("carries on when storage is blocked", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const block = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: block, setItem: block });
    const page = await loadPage();
    const game = page.createSavedGame(medium, { songChoice: "random" }, song);
    page.guess(game, "love");
    expect(page.findSavedGame(medium)).toBeNull();
    expect(logged).toHaveBeenCalledTimes(2);
  });
});
