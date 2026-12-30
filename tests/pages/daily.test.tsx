import { screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import {
  api,
  button,
  cards,
  choose,
  click,
  guess,
  pastGuess,
  refresh,
  start,
  user,
  visit,
} from "./visit";

const nextDay = () => vi.setSystemTime(new Date("2027-03-02T12:00:00Z"));

it("starts today's song on the chosen difficulty", async () => {
  await visit("/daily");
  await start("Hard");

  expect(screen.getByText(/^Song 3 · Daily · .*Difficulty: Hard/)).toBeTruthy();
});

it("lists today's games, and resumes the one that's picked", async () => {
  await visit("/daily");
  await start("Hard");
  await guess("rain");
  await pastGuess(/^1\. rain/);
  await visit("/daily");
  await start("Easy");

  await visit("/daily");
  await waitFor(() => expect(cards()).toHaveLength(2));
  const [easy, hard] = cards();
  expect(easy.textContent).toContain("Easy");
  expect(hard.textContent).toMatch(/Hard.*1 guess,/);

  await user.click(within(hard).getByRole("button", { name: "Resume" }));
  expect(await pastGuess(/^1\. rain: 30 reveals/)).toBeTruthy();
});

it("keeps a game started again on the same day as a daily", async () => {
  await visit("/daily");
  await start("Hard");
  await guess("rain");
  await pastGuess(/^1\. rain/);

  await refresh();
  await click("Start again");
  expect(await screen.findByText("Past guesses (0):")).toBeTruthy();
  expect(screen.getByText(/· Daily ·/)).toBeTruthy();

  await visit("/past-games");
  await user.click(screen.getAllByRole("link", { name: "Restart" })[0]);
  expect(
    await screen.findByRole("heading", { name: "Daily song" }),
  ).toBeTruthy();
  expect(
    screen.getByRole<HTMLInputElement>("radio", { name: "Hard" }).checked,
  ).toBe(true);
});

it("treats an earlier day's song as an ordinary one from then on", async () => {
  await visit("/daily");
  await start();
  await guess("rain");
  await pastGuess(/^1\. rain/);
  nextDay();

  await refresh();
  expect(await screen.findByText(/· Daily ·/)).toBeTruthy();
  await click("Start again");
  await screen.findByText("Past guesses (0):");
  expect(screen.queryByText(/· Daily ·/)).toBeNull();

  await visit("/daily");
  await button("Start game");
  expect(cards()).toHaveLength(0);

  await visit("/past-games");
  const daily = cards().find((card) => /Daily/.test(card.textContent ?? ""));
  await user.click(within(daily!).getByRole("link", { name: "Restart" }));
  const songId = await screen.findByRole<HTMLInputElement>("textbox", {
    name: "Song ID",
  });
  expect(songId.value).toBe("3");
});

it("clears only the game that's picked, after asking", async () => {
  await visit("/daily");
  await start("Hard");
  await visit("/daily");
  await start("Easy");
  await visit("/daily");
  await waitFor(() => expect(cards()).toHaveLength(2));

  const clear = () =>
    user.click(within(cards()[0]).getByRole("button", { name: "Clear" }));
  await clear();
  await click("Keep it");
  expect(cards()).toHaveLength(2);

  await clear();
  await click("Clear it");
  await waitFor(() => expect(cards()).toHaveLength(1));
  expect(cards()[0].textContent).toContain("Hard");
});

it("says when today's song can't be loaded, and can be tried again", async () => {
  await visit("/daily");
  api.down = ["/songs/daily"];
  await choose("Easy");
  await click("Start game");
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Couldn't get today's song",
  );

  api.down = [];
  await start();
  expect(screen.getByText(/· Daily ·/)).toBeTruthy();
});
