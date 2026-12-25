import { test, expect, type Locator, type Page } from "@playwright/test";

function getHeroPicture(page: Page) {
  return page.locator("section svg").first();
}

function scrollToHeroPicture(page: Page) {
  return getHeroPicture(page).locator("..").scrollIntoViewIfNeeded();
}

function getIntroStates(page: Page) {
  return getHeroPicture(page).evaluate((picture) => [
    ...new Set(
      picture
        .getAnimations({ subtree: true })
        .map((animation) => animation.playState)
    ),
  ]);
}

function getCentre(locator: Locator) {
  return locator.evaluate(
    (element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    },
    undefined,
    { timeout: 1000 }
  );
}

test.describe("Homepage", () => {
  test("should load homepage with hero section", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/qual\.is/i);

    const heroHeading = page.getByRole("heading", {
      name: /connecting the dots.*decoding complexity/i,
    });
    await expect(heroHeading).toBeVisible();
  });

  test("should display navigation links", async ({ page }) => {
    await page.goto("/");

    const menuButton = page.getByRole("button", { name: /toggle menu/i });
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await page.waitForTimeout(300);
    }

    const aboutLinks = page.getByRole("link", { name: /about/i });
    const blogLinks = page.getByRole("link", { name: /blog/i });

    const aboutCount = await aboutLinks.count();
    const blogCount = await blogLinks.count();

    expect(aboutCount).toBeGreaterThan(0);
    expect(blogCount).toBeGreaterThan(0);
  });

  test("should have working navigation to About page", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: /about/i }).first().click();

    await expect(page).toHaveURL("/about");

    const heading = page.locator("h1, h2").first();
    await expect(heading).toBeVisible();
  });

  test("should have working navigation to Blog page", async ({ page }) => {
    await page.goto("/");

    const menuButton = page.getByRole("button", { name: /toggle menu/i });
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await page.waitForTimeout(300);
    }

    await page.getByRole("link", { name: /blog/i }).first().click();

    await expect(page).toHaveURL("/blog");
  });

  test("should display services section", async ({ page }) => {
    await page.goto("/");

    const servicesHeading = page.getByRole("heading", { name: "Services" });
    await expect(servicesHeading).toBeVisible();
  });

  test("should finish the hero intro within five seconds", async ({ page }) => {
    await page.goto("/", { waitUntil: "commit" });
    await scrollToHeroPicture(page);
    await expect.poll(() => getIntroStates(page)).toContain("running");

    await expect
      .poll(() => getIntroStates(page), { timeout: 5000 })
      .toEqual([]);
  });

  test("should hold the hero intro until the picture is scrolled into view", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 600 });
    await page.goto("/");
    await expect.poll(() => getIntroStates(page)).toEqual(["paused"]);

    await scrollToHeroPicture(page);

    await expect.poll(() => getIntroStates(page)).toEqual(["running"]);
  });

  test("should hide the letter lines while the hero intro is held", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 600 });
    await page.goto("/");
    await expect.poll(() => getIntroStates(page)).toEqual(["paused"]);

    const letterLine = page.locator(".hero-letter-line").first();
    await expect(letterLine).toHaveCSS("stroke-dasharray", "1px");
    await expect(letterLine).toHaveCSS("stroke-dashoffset", "1px");
  });

  test("should release the pointer links when a jump scroll starts the held intro", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 700, height: 700 });
    await page.goto("/");
    await expect.poll(() => getIntroStates(page)).toEqual(["paused"]);
    const pointerLinks = page.locator(".hero-pointer-links");
    await expect(async () => {
      await page.mouse.move(340, 690);
      await page.mouse.move(350, 690);
      await expect(pointerLinks).toHaveCSS("opacity", "1", { timeout: 500 });
    }).toPass({ timeout: 5000 });
    await page.waitForTimeout(500);

    await page.evaluate(() =>
      window.scrollBy({ top: 620, behavior: "instant" })
    );
    await expect.poll(() => getIntroStates(page)).toContain("running");
    await page.mouse.move(350, 695);

    await expect(pointerLinks).toHaveCSS("opacity", "0");
  });

  test("should show the finished hero picture when reduced motion is requested", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    await page.goto("/");

    expect(await getIntroStates(page)).toEqual([]);
  });

  test("should hide the pointer links when reduced motion is requested", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await scrollToHeroPicture(page);
    const pointerLinks = page.locator(".hero-pointer-links");

    await expect(async () => {
      const pictureCentre = await getCentre(getHeroPicture(page));
      await page.mouse.move(pictureCentre.x - 5, pictureCentre.y);
      await page.mouse.move(pictureCentre.x, pictureCentre.y);
      await expect(pointerLinks).toBeAttached({ timeout: 500 });
    }).toPass({ timeout: 5000 });

    await expect(pointerLinks).toBeHidden();
  });

  test("should draw a dot under the pointer when it moves over the hero picture", async ({
    page,
  }) => {
    await page.goto("/");
    const picture = getHeroPicture(page);
    await scrollToHeroPicture(page);

    await expect(async () => {
      const pictureCentre = await getCentre(picture);
      const pointer = {
        x: Math.round(pictureCentre.x + 60),
        y: Math.round(pictureCentre.y + 40),
      };
      await page.mouse.move(pointer.x - 5, pointer.y);
      await page.mouse.move(pointer.x, pointer.y);
      const dot = await getCentre(page.locator(".hero-pointer-links circle"));
      expect(dot.x).toBeCloseTo(pointer.x, 0);
      expect(dot.y).toBeCloseTo(pointer.y, 0);
    }).toPass({ timeout: 5000 });
  });

  test("should allow the analytics script to send events", async ({ page }) => {
    const response = await page.goto("/");

    const securityPolicy = response?.headers()["content-security-policy"];
    expect(securityPolicy).toMatch(/connect-src[^;]* gateway\.umami\.is/);
  });

  test("should have proper meta tags for SEO", async ({ page }) => {
    await page.goto("/");

    const metaDescription = page.locator('meta[name="description"]');
    await expect(metaDescription).toHaveAttribute("content", /.+/);

    const ogTitle = page.locator('meta[property="og:title"]');
    await expect(ogTitle).toHaveAttribute("content", /.+/);
  });
});
