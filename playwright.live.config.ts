import { defineConfig, devices } from "@playwright/test";

// Sends ONE real message through the live site and follows it to the organizers' mail server.
// Runs monthly from .github/workflows/contact-delivery.yml, never on pull requests.
export default defineConfig({
  testDir: "tests/live",
  timeout: 300_000,
  retries: 0, // a retry would send another real email
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { ...devices["Desktop Chrome"], baseURL: "https://cloudnativesdq.org", locale: "es-ES" },
});
