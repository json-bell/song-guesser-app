import { screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import {
  api,
  click,
  guess,
  guessesSent,
  pastGuess,
  refresh,
  visit,
} from "./visit";

// Song 1: "Paper Boats", "paper boats on the river / the river runs home". Its own thresholds,
// so changing the presets can't break these.
const GAME =
  "/game/1?threshold=0.5&reveal_threshold=0.9&title_threshold=0.5&title_reveal_threshold=0.9";

async function open() {
  await visit(GAME);
  await screen.findByRole("textbox", { name: "Guess a word" });
}

it("shows what each guess revealed and hinted", async () => {
  await open();
  await guess("river");
  expect(await pastGuess("1. river: 2 reveals, 0 hints")).toBeTruthy();
  expect(screen.getAllByRole("button", { name: "river" })).toHaveLength(2);

  // Close to "boats", which is in the title and the lyrics
  await guess("ship");
  expect(await pastGuess("2. ship: 0 reveals, 2 hints")).toBeTruthy();
});

it("announces a win once, and keeps the banner", async () => {
  await open();
  await guess("paper");
  await pastGuess(/^1\. paper/);
  expect(screen.queryByText(/You won!/)).toBeNull();

  await guess("boats");
  expect(
    await screen.findByRole("dialog", { name: "You've won!" }),
  ).toBeTruthy();
  expect(screen.getByText("You won! In 2 guesses")).toBeTruthy();

  await refresh();
  await click("Resume");
  expect(await screen.findByText("You won! In 2 guesses")).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("sends nothing for a repeated guess", async () => {
  await open();
  await guess("river");
  await pastGuess(/^1\. river/);
  await guess("River");

  expect(await screen.findByText("Already guessed.")).toBeTruthy();
  expect(guessesSent()).toEqual(["river"]);
});

it("doesn't count a guess that fails", async () => {
  await open();
  await guess("xyzzy");
  expect(
    await screen.findByText('"xyzzy" isn\'t a word we know.'),
  ).toBeTruthy();

  api.down = ["guess=river"];
  await guess("river");
  expect(await screen.findByText(/"river" couldn't be checked/)).toBeTruthy();
  expect(screen.getByText("Past guesses (0):")).toBeTruthy();

  api.down = [];
  await guess("river");
  expect(await pastGuess(/^1\. river: 2 reveals/)).toBeTruthy();
});

it("sends a resumed game's guesses again, and any that fail when asked", async () => {
  await open();
  await guess("river");
  await pastGuess(/^1\. river/);
  await guess("home");
  await pastGuess(/^2\. home/);

  await refresh();
  api.down = ["guess=river"];
  await click("Resume");
  expect(await pastGuess("2. home: 1 reveal, 0 hints")).toBeTruthy();
  expect(await screen.findByText(/1 guess couldn't be loaded/)).toBeTruthy();
  expect(
    await pastGuess("1. river: couldn't be loaded (no response)"),
  ).toBeTruthy();

  api.down = [];
  await click("Try now");
  expect(await pastGuess("1. river: 2 reveals, 0 hints")).toBeTruthy();
  await waitFor(() =>
    expect(screen.queryByText(/couldn't be loaded/)).toBeNull(),
  );
});
