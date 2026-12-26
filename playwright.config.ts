import { defineConfig, devices } from "@playwright/test";

// End-to-end smoke tests against the production build (`pnpm build` first). CI runs them on every
// PR, so a dependency bump only auto-merges when the site still works.
// E2E_PORT lets two worktrees run the suite at once without testing each other's server.
const PORT = Number(process.env.E2E_PORT || 3100);
// The site under test talks to tests/e2e/fake-resend.mjs, so no test can send a real email.
export const FAKE_RESEND_URL = `http://127.0.0.1:${PORT + 1000}`;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 860 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node tests/e2e/fake-resend.mjs",
      env: { PORT: String(PORT + 1000) },
      url: `${FAKE_RESEND_URL}/emails`,
      reuseExistingServer: false,
    },
    {
      command: `pnpm start --port ${PORT}`,
      url: `http://localhost:${PORT}`,
      timeout: 120_000,
      // These win over .env files. Never reuse a running server: it could hold a real key.
      env: { RESEND_API_KEY: "re_fake", RESEND_BASE_URL: FAKE_RESEND_URL },
      reuseExistingServer: false,
    },
  ],
});
