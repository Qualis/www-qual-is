import { test, expect } from "@playwright/test";
import { getTabKey } from "./keyboard";

const PHONE = { width: 390, height: 664 };
const CONTROLS = ":is(nav, main, footer) :is(a[href], button, input):visible";

test.describe("Accessibility", () => {
  test("should have proper heading hierarchy on homepage", async ({ page }) => {
    await page.goto("/");

    const h1 = page.locator("h1");
    await expect(h1.first()).toBeVisible();

    expect(await h1.count()).toBeGreaterThan(0);
  });

  test("should have alt text on images", async ({ page }) => {
    await page.goto("/");

    const images = page.locator("img");
    const imageCount = await images.count();

    if (imageCount > 0) {
      for (let i = 0; i < Math.min(imageCount, 5); i++) {
        const image = images.nth(i);
        const alt = await image.getAttribute("alt");

        expect(alt).not.toBeNull();
      }
    }
  });

  test("should have proper link text (no 'click here')", async ({ page }) => {
    await page.goto("/");

    const badLinks = page.getByRole("link", { name: /\bclick here\b|^here$/i });
    expect(await badLinks.count()).toBe(0);
  });

  for (const path of ["/", "/about", "/blog", "/posts/the-three-day-wait"]) {
    test(`should end ${path} with a dark footer in the light theme`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: "light" });
      await page.goto(path);

      await expect(page.locator("footer")).toHaveCSS(
        "background-color",
        "rgb(6, 13, 38)"
      );
    });
  }

  for (const colorScheme of ["light", "dark"] as const) {
    test(`should show everything in the footer in one quiet blue in the ${colorScheme} theme`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto("/");

      const colors = await page
        .locator("footer :is(a, a > span, svg)")
        .evaluateAll((elements) =>
          elements.map((element) => getComputedStyle(element).color)
        );

      expect([...new Set(colors)]).toEqual(["rgba(44, 148, 238, 0.85)"]);
    });
  }

  test("should make the links in the footer large enough to tap on a phone", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    const footer = page.locator("footer");

    for (const name of ["About", "LinkedIn Profile", "GitHub Profile"]) {
      const box = await footer.getByRole("link", { name }).boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
  });

  test("should reach every control on the homepage with the Tab key", async ({
    page,
    browserName,
  }) => {
    await page.goto("/");

    for (const control of await page.locator(CONTROLS).all()) {
      await page.keyboard.press(getTabKey(browserName));
      await expect(control).toBeFocused();
    }
  });

  test("should open a page from the phone menu by keyboard", async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    const about = page
      .getByRole("navigation")
      .getByRole("link", { name: "About" });

    await page.getByRole("button", { name: "Toggle menu" }).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press(getTabKey(browserName));
    await page.keyboard.press(getTabKey(browserName));
    await expect(about).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL("/about");
  });

  test("should have lang attribute on html element", async ({ page }) => {
    await page.goto("/");

    const html = page.locator("html");
    const lang = await html.getAttribute("lang");

    expect(lang).toBeTruthy();
    expect(lang).toMatch(/^[a-z]{2}(-[A-Z][A-Z])?$/);
  });

  test("should have proper viewport meta tag", async ({ page }) => {
    await page.goto("/");

    const viewport = page.locator('meta[name="viewport"]');
    await expect(viewport).toHaveAttribute("content", /width=device-width/);
  });

  test("should have skip to main content link", async ({ page }) => {
    await page.goto("/");

    const skipLink = page.locator('a[href="#main"], a[href="#content"]');

    if ((await skipLink.count()) > 0) {
      const text = await skipLink.first().textContent();
      expect(text?.toLowerCase()).toContain("skip");
    }
  });
});
