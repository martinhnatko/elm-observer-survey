import { defineConfig } from "@playwright/test";

// Tests run against the production build (npm test builds it first).
export default defineConfig({
  testDir: "tests",
  timeout: 120_000,
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://localhost:4179/",
    viewport: { width: 1440, height: 900 },
    // Uses the installed Google Chrome; in CI use `npx playwright install chromium` and drop `channel`.
    channel: process.env.CI ? undefined : "chrome",
  },
  webServer: {
    command: "npx vite preview --port 4179 --strictPort",
    url: "http://localhost:4179/",
    reuseExistingServer: false,
  },
});
