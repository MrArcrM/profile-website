import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4186",
    viewport: { width: 1440, height: 832 },
    channel: existsSync("/Applications/Google Chrome.app")
      ? "chrome"
      : undefined,
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  webServer: {
    command: "python3 -m http.server 4186 --bind 127.0.0.1 --directory out",
    url: "http://127.0.0.1:4186",
    reuseExistingServer: !process.env.CI,
    stderr: "ignore",
  },
});
