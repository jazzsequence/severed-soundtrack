import { defineConfig, devices } from "@playwright/test";

/**
 * Accessibility checks run against the production standalone server, the same artifact Pantheon runs.
 * Build first (`pnpm build`); CI does this before invoking `pnpm test:a11y`.
 */

/**
 * 3100 unless E2E_PORT says otherwise. Two runs at once (two checkouts, parallel agents) need two ports: on one,
 * `reuseExistingServer` below attaches the second run to the first run's server, built from different code, and
 * both report on the wrong build. Give each checkout its own port and each its own build.
 */
function e2ePort(): number {
  const raw = process.env.E2E_PORT;
  if (!raw) return 3100;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`E2E_PORT must be a whole number from 1 to 65535, got "${raw}"`);
  }
  return port;
}
const PORT = e2ePort();

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://127.0.0.1:${PORT}`, colorScheme: "dark" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "node .next/standalone/server.js",
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
    // The server's error stream is hidden by default: with the placeholder P1 key it logs "Authentication required"
    // on every request, which reads like skipped tests. Set E2E_VERBOSE=1 to see it when debugging.
    stderr: process.env.E2E_VERBOSE ? "pipe" : "ignore",
    env: {
      PORT: String(PORT),
      HOSTNAME: "127.0.0.1",
      E2E_FIXTURES: "1", // enables the test-only /e2e-fixtures/<name> route
      // Deterministic by default: with a placeholder key P1 reads fail, so bio, tour and merch render from the
      // repo copy exactly as they do in CI. Set P1_LIVE=1 (with real credentials in .env) to test live content.
      ...(process.env.P1_LIVE ? {} : { CSS_API_KEY: "e2e-placeholder" }),
    },
    timeout: 60_000,
  },
});
