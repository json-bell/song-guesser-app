import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/journeys",
  // The Chrome that's already installed, so there's no browser to download.
  use: {
    channel: "chrome",
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
  },
  workers: 2,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  // Uses the dev server if it's running. Otherwise it needs a build, as in CI.
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
  },
});
