import { test, expect, type Page } from "@playwright/test";

async function blockSiteStorage(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new DOMException("The operation is insecure.", "SecurityError");
      },
    });
  });
}

async function chooseDark(page: Page) {
  await expect(async () => {
    await page.getByRole("button", { name: "Toggle theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-mode", "dark", {
      timeout: 500,
    });
  }).toPass({ timeout: 8000 });
}

test.describe("Theme Switcher", () => {
  test("should have theme switcher visible", async ({ page }) => {
    await page.goto("/");

    const themeSwitcher = page.locator(
      '[aria-label*="theme"], button[aria-label*="dark"], button[aria-label*="light"], [data-testid="theme-switcher"]'
    );

    expect(await themeSwitcher.count()).toBeGreaterThan(0);
  });

  test("should toggle theme when clicked", async ({ page }) => {
    await page.goto("/");

    const initialTheme = await page.locator("html").getAttribute("data-theme");
    const initialClass = await page.locator("html").getAttribute("class");

    const themeSwitcher = page
      .locator(
        '[aria-label*="theme"], button[aria-label*="dark"], button[aria-label*="light"], [data-testid="theme-switcher"]'
      )
      .first();

    if (await themeSwitcher.isVisible()) {
      await themeSwitcher.click();

      await page.waitForTimeout(300);

      const newTheme = await page.locator("html").getAttribute("data-theme");
      const newClass = await page.locator("html").getAttribute("class");

      const themeChanged =
        newTheme !== initialTheme || newClass !== initialClass;
      expect(themeChanged).toBe(true);
    }
  });

  for (const address of ["/", "/about", "/blog", "/posts/the-three-day-wait"]) {
    test(`should show ${address} without errors when the visitor blocks site storage`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", ({ message }) => errors.push(message));
      await blockSiteStorage(page);

      await page.goto(address);
      await chooseDark(page);

      expect(errors).toEqual([]);
    });
  }

  test("should keep the theme on the next page when the visitor blocks site storage", async ({
    page,
  }) => {
    await blockSiteStorage(page);
    await page.goto("/");
    await chooseDark(page);

    await page
      .getByRole("region", { name: "Ready to scale your engineering team?" })
      .getByRole("link", { name: "About" })
      .click();
    await expect(page).toHaveURL("/about");

    await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
  });

  test("should persist theme preference across page navigation", async ({
    page,
  }) => {
    await page.goto("/");

    const themeSwitcher = page
      .locator(
        '[aria-label*="theme"], button[aria-label*="dark"], button[aria-label*="light"], [data-testid="theme-switcher"]'
      )
      .first();

    if (await themeSwitcher.isVisible()) {
      await themeSwitcher.click();
      await page.waitForTimeout(300);

      const themeAfterSwitch = await page
        .locator("html")
        .getAttribute("data-theme");
      const classAfterSwitch = await page.locator("html").getAttribute("class");

      await page.goto("/about");

      const themeOnNewPage = await page
        .locator("html")
        .getAttribute("data-theme");
      const classOnNewPage = await page.locator("html").getAttribute("class");

      expect(themeOnNewPage).toBe(themeAfterSwitch);
      expect(classOnNewPage).toBe(classAfterSwitch);
    }
  });
});
