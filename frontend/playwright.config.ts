import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.TEST_URL,
    channel: process.env.CHROME_CHANNEL || undefined,
    headless: true,
    trace: "off",
  },
});
