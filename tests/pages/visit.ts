import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosResponse } from "axios";
import type { ReactElement } from "react";
import { vi } from "vitest";
import { answer } from "../fake-api";

type PageProps = {
  params: Promise<{ songId: string }>;
  searchParams: Promise<Record<string, string>>;
};
type Page = (props: PageProps) => ReactElement | Promise<ReactElement>;

const loadPage = async (path: string): Promise<Page> => {
  if (path === "/daily") return (await import("@/app/daily/page")).default;
  if (path === "/new-game")
    return (await import("@/app/new-game/page")).default;
  if (path === "/past-games")
    return (await import("@/app/past-games/page")).default;
  if (path.startsWith("/game/"))
    return (await import("@/app/game/[songId]/page")).default;
  throw new Error(`No page at ${path}`);
};

export const api = {
  // Every request so far, such as "/game/guess/1?guess=river&…"
  requests: [] as string[],
  // Paths containing any of these get no answer.
  down: [] as string[],
};

export const guessesSent = () =>
  api.requests
    .filter((url) => url.startsWith("/game/guess/"))
    .map((url) => new URL(url, "http://api.test").searchParams.get("guess"));

const today = () => new Date().toISOString().slice(0, 10);

let show: ((page: ReactElement) => void) | undefined;

async function go(address: string) {
  const url = new URL(address, "http://localhost:3000");
  const page = await loadPage(url.pathname);
  const element = await page({
    params: Promise.resolve({ songId: url.pathname.split("/")[2] }),
    searchParams: Promise.resolve(Object.fromEntries(url.searchParams)),
  });
  // Some time passes between pages, so games have an order.
  vi.advanceTimersByTime(1000);
  window.history.pushState(null, "", url);
  if (show) show(element);
  else show = render(element).rerender;
}

window.addEventListener("go", (e) => void go((e as CustomEvent).detail));
document.addEventListener("click", (e) => {
  const link = (e.target as Element).closest("a");
  if (!link) return;
  e.preventDefault();
  void go(link.href);
});

/** Loads an address from scratch, as typing it in would. Only what's saved is kept. */
export async function visit(address: string) {
  cleanup();
  show = undefined;
  vi.resetModules();
  api.requests = [];
  api.down = [];

  const { default: apiClient } = await import("@/libs/apiClient");
  apiClient.defaults.adapter = async (config) => {
    const url = new URL(apiClient.getUri(config));
    api.requests.push(url.pathname + url.search);
    if (api.down.some((path) => url.href.includes(path)))
      throw new AxiosError("Network Error", "ERR_NETWORK", config);
    const { status, body } = answer(url, today(), config.data);
    const response = { status, data: body, config } as AxiosResponse;
    if (status >= 400)
      throw new AxiosError("Failed", undefined, config, null, response);
    return response;
  };

  await go(address);
}

export const refresh = () =>
  visit(window.location.pathname + window.location.search);

export const user = userEvent.setup({ document });

export const button = (name: string) => screen.findByRole("button", { name });

export const click = async (name: string) => user.click(await button(name));

export const choose = async (name: string) =>
  user.click(screen.getByRole("radio", { name }));

/** Starts a game from a form, and waits for its page. */
export async function start(difficulty?: string) {
  if (difficulty) await choose(difficulty);
  await click("Start game");
  await screen.findByRole("textbox", { name: "Guess a word" });
}

export async function guess(word: string) {
  await user.type(
    screen.getByRole("textbox", { name: "Guess a word" }),
    `${word}{Enter}`,
  );
}

/** A guess in the past guesses, such as "1. river: 2 reveals, 0 hints". */
export const pastGuess = (text: string | RegExp) =>
  screen.findByText((_, element) => {
    if (element?.tagName !== "LI") return false;
    const content = element.textContent ?? "";
    return typeof text === "string" ? content === text : text.test(content);
  });

/** The cards of saved games, last played first. */
export const cards = () =>
  screen
    .queryAllByRole("listitem")
    .filter((item) => within(item).queryByRole("button", { name: "Resume" }));
