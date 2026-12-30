import { test, expect } from "@playwright/test";

test.describe("Files requested by crawlers and browsers", () => {
  test("should serve a favicon from the site root", async ({ request }) => {
    const response = await request.get("/favicon.ico");

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/");
  });

  test("should serve every icon listed in the web manifest", async ({
    request,
  }) => {
    const manifest = await request.get("/favicon/site.webmanifest");
    const { icons } = await manifest.json();

    for (const icon of icons) {
      const response = await request.get(icon.src);
      expect(response.status(), icon.src).toBe(200);
    }
  });

  test("should not name retired crawlers in robots.txt", async ({
    request,
  }) => {
    const robots = await (await request.get("/robots.txt")).text();

    expect(robots).not.toMatch(/anthropic-ai/i);
  });

  test("should serve the key that search engines check from the site root", async ({
    request,
  }) => {
    const key = "1162101b40c25cf7277f008bf9555b77";
    const response = await request.get(`/${key}.txt`);

    expect(await response.text()).toBe(key);
  });

  test("should name each main page as its own canonical URL", async ({
    request,
  }) => {
    for (const path of ["", "/blog", "/blog/engineer", "/about"]) {
      const html = await (await request.get(path || "/")).text();
      expect(html).toContain(
        `<link rel="canonical" href="https://www.qual.is${path}"/>`
      );
    }
  });
});
