import { afterEach, describe, expect, it, vi } from "vitest";

// The e2e run used to be pinned to port 3100, so two checkouts (or parallel agents) could not test at once, and
// `reuseExistingServer` would have attached the second run to the first run's server, built from different code.
// E2E_PORT moves a run to its own port; these tests pin that the one number reaches every place that needs it.
async function loadConfig(port?: string) {
  vi.resetModules();
  if (port === undefined) delete process.env.E2E_PORT;
  else process.env.E2E_PORT = port;
  return (await import("../playwright.config")).default;
}

describe("playwright.config.ts port", () => {
  const original = process.env.E2E_PORT;
  afterEach(() => {
    if (original === undefined) delete process.env.E2E_PORT;
    else process.env.E2E_PORT = original;
  });

  it("defaults to 3100, the port CI and the docs name", async () => {
    const c = await loadConfig();
    expect(c.use?.baseURL).toBe("http://127.0.0.1:3100");
    expect(c.webServer).toMatchObject({ url: "http://127.0.0.1:3100", env: { PORT: "3100" } });
  });

  it("treats an empty E2E_PORT as unset, like the other blank-able variables in this repo", async () => {
    const c = await loadConfig("");
    expect(c.use?.baseURL).toBe("http://127.0.0.1:3100");
  });

  it("E2E_PORT moves the server, its readiness URL and the base URL together", async () => {
    const c = await loadConfig("3187");
    expect(c.use?.baseURL).toBe("http://127.0.0.1:3187");
    expect(c.webServer).toMatchObject({ url: "http://127.0.0.1:3187", env: { PORT: "3187" } });
  });

  it.each(["abc", "0", "-1", "70000", "31.5", "3100x"])("rejects %j rather than starting on a surprise port", async (bad) => {
    await expect(loadConfig(bad)).rejects.toThrow(/E2E_PORT/);
  });
});
