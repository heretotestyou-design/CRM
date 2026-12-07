import { defineConfig } from "@playwright/test";

const externalURL = process.env.CRM_UI_BASE_URL;
const baseURL = externalURL ?? "http://127.0.0.1:4315";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.e2e.ts",
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.GITHUB_ACTIONS ? [["line"], ["github"]] : "list",
  use: {
    baseURL,
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL,
  },
  webServer: externalURL ? undefined : {
    command: "npm run start -- --hostname 127.0.0.1 --port 4315",
    url: baseURL,
  },
});
