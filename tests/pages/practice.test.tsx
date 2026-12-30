import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import {
  api,
  button,
  choose,
  click,
  guess,
  guessesSent,
  start,
  user,
  visit,
} from "./visit";

const songId = () => screen.getByRole("textbox", { name: "Song ID" });
const alert = async () => (await screen.findByRole("alert")).textContent;

it("starts a random song", async () => {
  await visit("/new-game");
  await start();
  expect(screen.getByText(/^Song 1 ·/)).toBeTruthy();
});

it("starts a chosen song, once its ID exists", async () => {
  await visit("/new-game");
  await choose("Choose ID");
  await click("Start game");
  expect(await alert()).toBe("Enter a song ID.");

  await user.type(songId(), "99");
  await click("Start game");
  expect(await alert()).toBe("There's no song 99.");

  await user.clear(songId());
  await user.type(songId(), "2");
  await start();
  expect(screen.getByText(/^Song 2 ·/)).toBeTruthy();
});

it("starts the daily song, and mentions a game already started", async () => {
  await visit("/new-game");
  await choose("Daily");
  expect(screen.queryByRole("link", { name: "Resume it" })).toBeNull();
  await start();
  expect(screen.getByText(/^Song 3 · Daily ·/)).toBeTruthy();

  await visit("/new-game");
  await choose("Daily");
  await user.click(screen.getByRole("link", { name: "Resume it" }));
  expect(await button("Resume")).toBeTruthy();
});

it("says when the API fails, and can be tried again", async () => {
  await visit("/new-game");
  api.down = ["/songs/random"];
  await click("Start game");
  expect(await alert()).toContain("Couldn't pick a random song");

  api.down = [];
  await start();
  expect(screen.getByText(/^Song 1 ·/)).toBeTruthy();
});

it("shows the sliders only for Custom, and plays with its numbers", async () => {
  await visit("/new-game");
  expect(screen.queryAllByRole("slider")).toHaveLength(0);

  await choose("Custom");
  expect(screen.getAllByRole("slider")).toHaveLength(4);
  const lyricsHint = screen.getByRole("textbox", { name: /^Lyrics: hint/ });
  // On a 0.05 step: jsdom, unlike browsers, refuses a form with a slider between steps.
  await user.clear(lyricsHint);
  await user.type(lyricsHint, "0.35{Tab}");
  await start();
  await guess("river");

  expect(screen.getByText(/Difficulty: Custom \(lyrics 0\.35/)).toBeTruthy();
  expect(guessesSent()).toEqual(["river"]);
  expect(api.requests.at(-1)).toContain("&threshold=0.35");
});
