import { expect, Page, test } from "@playwright/test";
import { answer, API_PATHS } from "../fake-api";

// Only what needs a real browser: whole journeys, layout and scrolling. The rest is in
// tests/pages.

const today = () => new Date().toISOString().slice(0, 10);

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => API_PATHS.test(url.pathname),
    (route) => {
      const { status, body } = answer(
        new URL(route.request().url()),
        today(),
        route.request().postData() ?? undefined,
      );
      return route.fulfill({
        status,
        json: body,
        headers: { "access-control-allow-origin": "*" },
      });
    },
  );
});

/** A new player's first visit. */
async function arrive(page: Page) {
  await page.goto("/");
  const tutorial = page.getByRole("dialog", { name: "How to play" });
  await tutorial.getByLabel("Don't show this again").check();
  await tutorial.getByRole("button", { name: "Close", exact: true }).click();
  await expect(tutorial).toBeHidden();
}

async function startGame(page: Page) {
  await page.getByRole("button", { name: "Start game" }).click();
  await expect(guessBox(page)).toBeVisible();
}

const guessBox = (page: Page) =>
  page.getByLabel("Guess a word", { exact: true });

async function guess(page: Page, word: string) {
  await guessBox(page).fill(word);
  await guessBox(page).press("Enter");
}

test("start the daily, guess, refresh, resume and win", async ({ page }) => {
  await arrive(page);
  await expect(page.getByRole("heading", { name: "Daily song" })).toBeVisible();
  await startGame(page);
  await guess(page, "glass");
  await expect(page.getByText(/^1\. glass: \d+ reveals/)).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByText(/^1\. glass: \d+ reveals/)).toBeVisible();

  await guess(page, "harbour");
  await expect(page.getByRole("dialog", { name: "You've won!" })).toBeVisible();
  await page.getByRole("button", { name: "Keep guessing" }).click();
  await expect(page.getByText("You won! In 2 guesses")).toBeVisible();
});

test("a changed theme is kept after a refresh", async ({ page }) => {
  await arrive(page);
  const background = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const dark = await background();

  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByText("Light", { exact: true }).click();
  await expect.poll(background).not.toBe(dark);

  const light = await background();
  await page.reload();
  expect(await background()).toBe(light);
});

test.describe("on a phone", () => {
  test.use({
    viewport: { width: 360, height: 640 },
    isMobile: true,
    hasTouch: true,
  });

  // The styles clip what's too wide, so it's cut off rather than scrolling. Only the body's own
  // width shows it.
  const fitsAcross = async (page: Page) =>
    (await page.evaluate(() => document.body.scrollWidth)) <=
    page.viewportSize()!.width;

  test("the menu reaches every page, and each fits", async ({ page }) => {
    await arrive(page);
    await startGame(page);
    expect(await fitsAcross(page)).toBe(true);

    for (const [link, path] of [
      ["Past games", "/past-games"],
      ["Practice", "/new-game"],
      ["Daily", "/daily"],
    ]) {
      await page.getByRole("button", { name: "Menu" }).tap();
      const menu = page.getByRole("dialog", { name: "Menu" });
      await menu.getByRole("link", { name: link }).tap();
      await expect(page).toHaveURL(new RegExp(path));
      await expect(menu).toBeHidden();
      expect(await fitsAcross(page), `${link} fits`).toBe(true);
    }
  });

  test("the guess box stays in view until it's unpinned", async ({ page }) => {
    await arrive(page);
    await startGame(page);
    const scrollDown = () => page.evaluate(() => scrollTo(0, 600));

    await scrollDown();
    await expect(guessBox(page)).toBeInViewport();

    await page
      .getByRole("button", { name: "Keep the guess box on screen" })
      .tap();
    await scrollDown();
    await expect(guessBox(page)).not.toBeInViewport();
  });
});
