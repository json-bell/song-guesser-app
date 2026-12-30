import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Vitest doesn't read tsconfig's paths, so `@/` needs repeating here.
const resolve = {
  alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
};

export default defineConfig({
  test: {
    projects: [
      { resolve, test: { name: "libs", include: ["src/**/*.test.ts"] } },
      {
        resolve,
        test: {
          name: "pages",
          include: ["tests/pages/**/*.test.tsx"],
          testTimeout: 20_000,
          environment: "jsdom",
          environmentOptions: { jsdom: { url: "http://localhost:3000" } },
          setupFiles: "tests/pages/setup.tsx",
          env: { NEXT_PUBLIC_API_URL: "http://api.test" },
        },
      },
    ],
  },
});
