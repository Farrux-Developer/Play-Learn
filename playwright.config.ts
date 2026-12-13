import { defineConfig, devices } from "@playwright/test";
import { PRELOADER_KEY } from "./lib/preloader";

// A port of its own, so the suite never talks to a `next dev` server on 3000 by accident.
const port = 3100;
const baseURL = `http://localhost:${port}`;
const isCi = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 2 : 0,
  reporter: isCi ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
    // Every test starts as a visitor who was welcomed a moment ago, so the home page's preloader
    // (lib/preloader.ts) does not cover what is being checked. tests/e2e/home.spec.ts clears it.
    storageState: {
      cookies: [],
      origins: [
        { origin: baseURL, localStorage: [{ name: PRELOADER_KEY, value: "9999999999999" }] },
      ],
    },
  },
  // Browser tests are *.spec.ts; a *.test.ts next to them is a unit test of a helper, for Vitest.
  testMatch: "**/*.spec.ts",
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testIgnore: "**/supabase/**" },
    // Sign-in against a local Supabase: npm run test:e2e:supabase (see CLAUDE.md). Without one, its
    // tests skip and say how to start it.
    {
      name: "supabase",
      use: { ...devices["Desktop Chrome"] },
      testMatch: "**/supabase/**/*.spec.ts",
    },
  ],
  // The suite runs against a production build, as the Next.js Playwright guide recommends.
  webServer: {
    command: `npm run build && npm run start -- --port ${port}`,
    url: baseURL,
    reuseExistingServer: !isCi,
    timeout: 180_000,
  },
});
