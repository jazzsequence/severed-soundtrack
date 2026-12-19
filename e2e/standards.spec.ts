import { expect, test } from "@playwright/test";

import { albums, band, features, when } from "./helpers/config";

/** Pages that render in a normal session; /ticket needs query parameters. */
const pages = [
  "/", "/albums", "/albums/severed", "/listen", "/about", "/privacy",
  ...when("lyrics", "/lyrics", "/lyrics/orientation"),
  ...when("tour", "/tour", "/tickets/sample-city-2027-03-12", "/ticket?show=sample-city-2027-03-12&name=Test&qty=1&order=PRS-TEST01"),
  ...when("press", "/press"),
  ...when("merch", "/merch"),
];

test.describe("security headers", () => {
  test("public pages send the full set", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["strict-transport-security"]).toMatch(/max-age=31536000/);
    expect(h["strict-transport-security"]).toMatch(/includeSubDomains/);
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["permissions-policy"]).toBeTruthy();
    expect(h["x-frame-options"]).toBe("SAMEORIGIN");
    expect(h["content-security-policy"]).toMatch(/frame-ancestors 'self'/);
    expect(h["content-security-policy"]).toMatch(/upgrade-insecure-requests/);
    expect(h["x-xss-protection"]).toBeUndefined();
  });

  test("the P1 editor is exempt from the public CSP so it keeps working", async ({ request }) => {
    const h = (await request.get("/p1")).headers();
    expect(h["content-security-policy"]).toBeUndefined();
    expect(h["x-content-type-options"]).toBe("nosniff");
  });
});

test.describe("no CSP violations", () => {
  for (const route of pages) {
    test(route, async ({ page }) => {
      const violations: string[] = [];
      await page.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", (e) => {
          (window as unknown as { __csp: string[] }).__csp ??= [];
          (window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective} blocked ${e.blockedURI}`);
        });
      });
      page.on("console", (m) => {
        if (/content security policy/i.test(m.text())) violations.push(m.text());
      });
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      violations.push(...((await page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp)) ?? []));
      expect(violations).toEqual([]);
    });
  }
});

test.describe("discovery files", () => {
  test("robots.txt is valid and links the sitemap", async ({ request }) => {
    const body = await (await request.get("/robots.txt")).text();
    expect(body).toMatch(/User-Agent: \*/i);
    expect(body).toMatch(/Sitemap: https:\/\/.+\/sitemap\.xml/);
    expect(body).toMatch(/Disallow: \/p1/);
  });

  test("sitemap lists pages, albums and lyrics but not the private ticket page", async ({ request }) => {
    const body = await (await request.get("/sitemap.xml")).text();
    expect(body).toContain("/albums/severed");
    if (features.lyrics) expect(body).toContain("/lyrics/orientation");
    if (features.pressKit) expect(body).toContain("/press/kit");
    if (features.tour) expect(body).toContain("/tickets/sample-city-2027-03-12");
    expect(body).not.toMatch(/\/ticket<\/loc>/);
  });

  test("manifest has a maskable icon", async ({ request }) => {
    const m = await (await request.get("/manifest.webmanifest")).json();
    expect(m.icons.some((i: { purpose: string }) => i.purpose === "maskable")).toBe(true);
    for (const i of m.icons) expect((await request.get(i.src)).status()).toBe(200);
  });

  test("llms.txt is plain text", async ({ request }) => {
    const res = await request.get("/llms.txt");
    expect(res.headers()["content-type"]).toMatch(/text\/plain/);
    expect(await res.text()).toContain(`# ${band.name}`);
  });

  test("standard.site publication file is absent until a publication exists", async ({ request }) => {
    const res = await request.get("/.well-known/site.standard.publication");
    expect(res.status()).toBe(404);
  });

  test("security.txt only exists when a contact is configured", async ({ request }) => {
    const res = await request.get("/.well-known/security.txt");
    if (process.env.SECURITY_CONTACT) {
      expect(res.status()).toBe(200);
      expect(await res.text()).toMatch(/^Contact: /m);
    } else {
      expect(res.status()).toBe(404);
    }
  });
});

test.describe("page metadata", () => {
  for (const route of pages.filter((r) => !r.startsWith("/ticket?"))) {
    test(`${route} has canonical, description and Open Graph tags`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https:\/\/.+/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{20,}/);
      for (const p of ["og:title", "og:description", "og:image", "og:url", "og:type"]) {
        await expect(page.locator(`meta[property="${p}"]`).first(), p).toHaveAttribute("content", /.+/);
      }
    });
  }

  test("an album's song count on its page and in its structured data matches data/albums.json", async ({ page }) => {
    // Counts are computed from the data, never typed, so they cannot go stale; this fails if one ever disagrees with it.
    for (const album of albums) {
      await page.goto(`/albums/${album.slug}`);
      // Anchored on a space or the start so that "1 song" is not satisfied by "31 songs".
      const expected = album.tracks.length > 0 ? `${album.tracks.length} ${album.tracks.length === 1 ? "song" : "songs"}` : "No recordings yet";
      await expect(page.locator("h1 ~ p").filter({ hasText: new RegExp(`(^|\\s)${expected}$`) }), `${album.slug} header`).toHaveCount(1);
      const nodes = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
      expect(nodes.find((n) => n["@type"] === "MusicAlbum")?.numTracks, `${album.slug} numTracks`).toBe(album.tracks.length);
    }
  });

  test("an album card's track count on the home page and the albums page matches data/albums.json", async ({ page }) => {
    for (const route of ["/", "/albums"]) {
      await page.goto(route);
      for (const album of albums) {
        // The card is the link to the album that carries its cover; other links to the same page are plain text or buttons.
        const card = page.locator(`a[href="/albums/${album.slug}"]`).filter({ has: page.locator("img") }).first();
        if (route === "/" && (await card.count()) === 0) continue; // the home page shows the featured album only
        const n = album.tracks.length;
        // Anchored on a space or the start so that "1 track" is not satisfied by "31 tracks".
        if (n > 0) await expect(card, `${album.slug} card on ${route}`).toHaveText(new RegExp(`(^|\\s)${n} ${n === 1 ? "track" : "tracks"}$`));
        else await expect(card, `${album.slug} card on ${route}`).not.toHaveText(/\d+ tracks?$/);
      }
    }
  });

  test("structured data parses and album pages describe their tracks", async ({ page }) => {
    await page.goto("/albums/severed");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const nodes = blocks.map((b) => JSON.parse(b));
    const album = nodes.find((n) => n["@type"] === "MusicAlbum");
    expect(album.track.length).toBeGreaterThan(0); // the tracklist grows, so no number is typed here; the count test above reads the data
    expect(nodes.some((n) => n["@type"] === "BreadcrumbList")).toBe(true);
  });
});
