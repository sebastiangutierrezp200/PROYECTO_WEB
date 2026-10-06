import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  workers: 2,
  timeout: 60000,
  expect: { timeout: 10000 },
  testDir: "./tests/browser",
  use: { baseURL: "http://127.0.0.1:3000", headless: true, channel: "msedge" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    {
      name: "mobile",
      use: {
        ...devices["iPhone 13"],
        defaultBrowserType: "chromium",
        channel: "msedge",
      },
    },
  ],
  reporter: "list",
});
