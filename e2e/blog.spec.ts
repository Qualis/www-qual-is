import { test, expect, type Locator, type Page } from "@playwright/test";

function getDrawingAnimations(cover: Locator) {
  return cover.evaluate((element) =>
    element
      .getAnimations({ subtree: true })
      .filter((animation) => animation instanceof CSSAnimation)
      .map(({ animationName }) => animationName)
  );
}

function getLastCover(page: Page) {
  return page.locator("a[href^='/posts/']").last();
}

function getLines(page: Page) {
  return page.locator("a[href^='/posts/'] path[pathLength]");
}

function getLineVisibilities(page: Page) {
  return getLines(page).evaluateAll((lines) => [
    ...new Set(lines.map((line) => getComputedStyle(line).visibility)),
  ]);
}

function waitUntilLastLineIsHeld(page: Page) {
  return expect(getLines(page).last()).toHaveClass(/hoverless:invisible/);
}

function claimToHover(page: Page) {
  return page.route(/\.css/, async (route) => {
    const response = await route.fetch();
    const styles = await response.text();
    await route.fulfill({
      response,
      body: styles.replace(/hover:\s*none/g, "hover: hover"),
    });
  });
}

function getNextAnimation(cover: Locator) {
  return cover.evaluate(
    (element: HTMLElement) =>
      new Promise((resolve) =>
        element.addEventListener("animationstart", ({ animationName }) =>
          resolve(animationName)
        )
      )
  );
}

test.describe("Blog Page", () => {
  test("should load blog page with posts", async ({ page }) => {
    await page.goto("/blog");

    await expect(page).toHaveURL("/blog");

    await expect(
      page.getByRole("heading", { name: "Engineering Musings" })
    ).toBeVisible();

    const hasHeroPost = (await page.locator("section").count()) > 0;
    expect(hasHeroPost).toBeTruthy();
  });

  test("should display topic filter", async ({ page }) => {
    await page.goto("/blog");

    await expect(
      page.getByRole("heading", { name: "Topic Filters" })
    ).toBeVisible();

    const filterButtons = page
      .locator("button")
      .filter({ hasText: /engineer|lead|manage|think/i });
    expect(await filterButtons.count()).toBeGreaterThan(0);
  });

  test("should filter posts by topic when clicking filter button", async ({
    page,
  }) => {
    await page.goto("/blog");

    const topicFilterButtons = page.locator("button.capitalize");
    const activeFilter = topicFilterButtons.filter({ hasText: /./i }).first();

    await activeFilter.waitFor({ state: "visible" });

    if (await activeFilter.isVisible()) {
      await expect(activeFilter).toHaveClass(/bg-primary/);

      const checkmarkPath = activeFilter.locator(
        'svg path[d*="M5 13l4 4L19 7"]'
      );
      await expect(checkmarkPath).toBeVisible();

      await activeFilter.click();
      await page.waitForTimeout(300);

      const classes = await activeFilter.getAttribute("class");
      expect(classes).not.toContain("bg-primary");

      const crossPath = activeFilter.locator(
        'svg path[d*="M6 18L18 6M6 6l12 12"]'
      );
      await expect(crossPath).toBeVisible();

      await activeFilter.click();
      await page.waitForTimeout(300);

      await expect(activeFilter).toHaveClass(/bg-primary/);

      await expect(checkmarkPath).toBeVisible();
    }
  });

  test("should show only the posts of the topic that is left", async ({
    page,
  }) => {
    await page.goto("/blog");

    for (const topic of ["Engineer", "Manage", "Think"]) {
      await page.getByRole("button", { name: topic }).click();
    }

    const topicLabels = page.locator("main span.capitalize");
    await expect(topicLabels.filter({ hasNotText: "lead" })).toHaveCount(0);
    await expect(topicLabels).not.toHaveCount(0);
  });

  test("should remember both topics when two are clicked at the same moment", async ({
    page,
  }) => {
    await page.goto("/blog");
    const engineer = page.getByRole("button", { name: "Engineer" });
    const lead = page.getByRole("button", { name: "Lead" });
    await expect(engineer).toHaveAttribute("aria-pressed", "true");

    await page.evaluate(() => {
      const buttons = document.querySelectorAll<HTMLElement>("[aria-pressed]");
      buttons[0]?.click();
      buttons[1]?.click();
    });

    await expect(engineer).toHaveAttribute("aria-pressed", "false");
    await expect(lead).toHaveAttribute("aria-pressed", "false");
  });

  test("should not report errors when topics are clicked in quick succession", async ({
    page,
  }) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.goto("/blog");

    for (const topic of ["Engineer", "Lead", "Think", "Engineer"]) {
      await page.getByRole("button", { name: topic }).click();
    }
    await expect(page.getByRole("button", { name: "Think" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );

    expect(errors).toEqual([]);
  });

  test("should not fade a cover from the colour of another post", async ({
    page,
  }) => {
    await page.goto("/blog");

    await expect(page.locator("a[href^='/posts/']").first()).toHaveCSS(
      "transition-property",
      "transform, box-shadow"
    );
  });

  test.describe("on a screen that can hover", () => {
    test.use({ hasTouch: false, isMobile: false });

    test("should redraw the line when a cover is hovered", async ({ page }) => {
      await page.goto("/blog");
      const cover = page.locator("a[href^='/posts/']").first();
      expect(await getDrawingAnimations(cover)).toEqual([]);

      await cover.hover();

      await expect
        .poll(() => getDrawingAnimations(cover))
        .toContain("connect-dots");
    });

    test("should not redraw the line when the visitor prefers reduced motion", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/blog");
      const cover = page.locator("a[href^='/posts/']").first();

      await cover.hover();

      await expect(cover.getByText("👀")).toHaveCSS("opacity", "1");
      expect(await getDrawingAnimations(cover)).toEqual([]);
    });

    test("should show the line of every cover without waiting for a scroll", async ({
      page,
    }) => {
      await page.goto("/blog");

      await waitUntilLastLineIsHeld(page);

      expect(await getLineVisibilities(page)).toEqual(["visible"]);
    });
  });

  test.describe("on a touch screen", () => {
    test.use({ hasTouch: true });

    test("should hold the line of a cover that is out of view", async ({
      page,
    }) => {
      await page.goto("/blog");

      await expect(getLines(page).last()).toHaveCSS("visibility", "hidden");
    });

    test("should hold the line of a cover that is out of view when the phone claims to hover", async ({
      page,
    }) => {
      await claimToHover(page);

      await page.goto("/blog");

      await expect(getLines(page).last()).toHaveCSS("visibility", "hidden");
    });

    test("should print the lines that are still held", async ({ page }) => {
      await page.goto("/blog");
      await waitUntilLastLineIsHeld(page);

      await page.emulateMedia({ media: "print" });

      expect(await getLineVisibilities(page)).toEqual(["visible"]);
    });

    test("should draw the line of a cover when it is scrolled into view", async ({
      page,
    }) => {
      await page.goto("/blog");
      await waitUntilLastLineIsHeld(page);
      const nextAnimation = getNextAnimation(getLastCover(page));

      await getLastCover(page).scrollIntoViewIfNeeded();

      expect(await nextAnimation).toBe("connect-dots");
      await expect(getLines(page).last()).toHaveCSS("visibility", "visible");
    });

    test("should show the finished lines when the visitor prefers reduced motion", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/blog");

      await waitUntilLastLineIsHeld(page);

      expect(await getLineVisibilities(page)).toEqual(["visible"]);
    });

    test("should not draw the line of a cover that is scrolled into view when the visitor prefers reduced motion", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/blog");
      await waitUntilLastLineIsHeld(page);

      await getLastCover(page).scrollIntoViewIfNeeded();

      const lastLine = getLines(page).last();
      await expect(lastLine).not.toHaveClass(/hoverless:invisible/);
      await expect(lastLine).toHaveCSS("animation-name", "none");
    });
  });

  test.describe("on a touch screen without scripts", () => {
    test.use({ hasTouch: true, javaScriptEnabled: false });

    test("should show the finished line of every cover", async ({ page }) => {
      await page.goto("/blog");

      await expect
        .poll(() => getDrawingAnimations(page.locator("body")))
        .toEqual([]);
      expect(await getLineVisibilities(page)).toEqual(["visible"]);
    });
  });

  test("should keep the date apart from the reading time when read without styles", async ({
    page,
  }) => {
    const html = await (await page.request.get("/blog")).text();

    expect(html.replace(/<[^>]*>/g, "")).toMatch(/, \d{4} \d+ min read/);
  });

  test("should give every post a cover of its own", async ({ page }) => {
    await page.goto("/blog");

    const lines = await page
      .locator("a[href^='/posts/'] path[pathLength]")
      .evaluateAll((paths) => paths.map((path) => path.getAttribute("d")));

    expect(new Set(lines).size).toBe(
      await page.locator("a[href^='/posts/']").count()
    );
  });

  test("should keep every title inside its cover on a phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/blog");

    const spilledHeights = await page
      .locator("a[href^='/posts/']")
      .evaluateAll((covers) =>
        covers.map((cover) => cover.scrollHeight - cover.clientHeight)
      );

    expect(Math.max(...spilledHeights)).toBe(0);
  });

  test("should not send the text of the posts with the list", async ({
    page,
  }) => {
    const html = await (await page.request.get("/blog")).text();

    expect(html).toContain("The Knowledge That Disappears");
    expect(html).not.toContain("published a cognitive taxonomy");
  });

  test("should show the same reading time as the post", async ({ page }) => {
    await page.goto("/blog");
    const readingTime = await page
      .getByText(/^\d+ min read$/)
      .first()
      .textContent();

    await page.locator("a[href^='/posts/']").first().click();

    await expect(
      page.getByText(`${parseInt(readingTime ?? "")} min left`)
    ).toBeVisible();
  });

  test("should navigate to individual post", async ({ page }) => {
    await page.goto("/blog");

    const postLink = page.locator("a[href^='/posts/']").first();

    await expect(postLink).toBeVisible();
    await postLink.click();

    await expect(page).toHaveURL(/\/posts\/.+/, { timeout: 15000 });
  });

  test("should have proper SEO meta tags", async ({ page }) => {
    await page.goto("/blog");

    const metaDescription = page.locator('meta[name="description"]');
    await expect(metaDescription).toHaveAttribute("content", /.+/);
  });

  test("should open the page of a topic from the label on a post", async ({
    page,
  }) => {
    await page.goto("/blog");

    await page
      .getByRole("main")
      .getByRole("link", { name: "engineer", exact: true })
      .first()
      .click();

    await expect(page).toHaveURL("/blog/engineer");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Software Engineering"
    );
  });
});
