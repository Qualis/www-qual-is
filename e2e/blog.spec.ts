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
  return page.locator("a[href^='/posts/']:visible").last();
}

function getLines(page: Page) {
  return page.locator("a[href^='/posts/']:visible path[pathLength]");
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

async function openFilters(page: Page) {
  const toggle = page.getByRole("button", { name: "Filters", exact: true });
  if (await toggle.isVisible()) {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }
}

function getOption(page: Page, value: string) {
  return page.locator("label").filter({
    has: page.locator(`input[type='radio'][value='${value}']`),
  });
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

  test("should show only the posts of the chosen topic", async ({ page }) => {
    await page.goto("/blog");

    await openFilters(page);
    await getOption(page, "lead").click();

    const topicLabels = page.locator("main li span.capitalize");
    await expect(topicLabels.filter({ hasNotText: "lead" })).toHaveCount(0);
    await expect(topicLabels).not.toHaveCount(0);
  });

  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`should give every picture the same size at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/blog");
      const showMore = page.getByRole("button", { name: /^Show \d+ more$/ });
      while (await showMore.isVisible()) {
        await showMore.click();
      }

      const sizes = await page
        .locator("main li > a[href^='/posts/']")
        .evaluateAll((pictures) =>
          pictures.map((picture) => {
            const { offsetWidth, offsetHeight } = picture as HTMLElement;
            return `${offsetWidth} × ${offsetHeight}`;
          })
        );

      expect(new Set(sizes).size).toBe(1);
    });
  }

  test("should keep long titles inside their pictures when only the text is twice as large", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/blog");
    await page.addStyleTag({
      content: "main li h3 { font-size: 36px !important }",
    });

    const overflows = await page
      .locator("main li:visible > a[href^='/posts/']")
      .evaluateAll((pictures) =>
        pictures.map((picture) => {
          const title = document.createRange();
          title.selectNodeContents(picture.querySelector("h3") as Element);
          return (
            title.getBoundingClientRect().bottom -
            picture.getBoundingClientRect().bottom
          );
        })
      );

    expect(Math.max(...overflows)).toBeLessThan(0);
  });

  test("should turn the arrow of the filters when they open on a phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/blog");
    const toggle = page.getByRole("button", { name: "Filters", exact: true });
    const getTurn = () =>
      toggle
        .locator("svg")
        .last()
        .evaluate(
          (arrow) => new DOMMatrix(getComputedStyle(arrow).transform).a
        );
    const turnBefore = await getTurn();

    await toggle.click();

    await expect.poll(getTurn).toBeCloseTo(-turnBefore, 5);
  });

  test("should not report errors when choices are made in quick succession", async ({
    page,
  }) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.goto("/blog");
    await openFilters(page);

    for (const option of ["engineer", "lead", "older", "any", "manage"]) {
      await getOption(page, option).first().click();
    }
    await expect(page).toHaveURL(/topic=manage/);

    expect(errors).toEqual([]);
  });

  test("should not report errors when a search is typed and deleted fast", async ({
    page,
  }) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.goto("/blog");
    const search = page.getByRole("searchbox");

    for (const letter of "technical debt and incident reviews") {
      await search.press(letter === " " ? "Space" : letter);
    }
    for (let left = await search.inputValue(); left; left = left.slice(1)) {
      await search.press("Backspace");
    }

    await expect(search).toHaveValue("");
    expect(errors).toEqual([]);
  });

  test("should return to the same posts after reading one", async ({
    page,
  }) => {
    await page.goto("/blog");
    await page.getByRole("button", { name: "Show 12 more" }).click();
    const post = page.locator("a[href^='/posts/']:visible").nth(15);
    await post.scrollIntoViewIfNeeded();
    const href = await post.getAttribute("href");
    await post.click();
    await page.waitForURL(`**${href}`);

    await page.goBack();

    await expect(page.locator(`main li a[href='${href}']`)).toBeInViewport();
  });

  test("should show every post again when the blog is opened from the menu", async ({
    page,
  }) => {
    await page.goto("/blog?topic=lead");
    const count = page.locator("#found-posts");
    await expect(
      page.getByRole("button", { name: /remove lead/i })
    ).toBeVisible();
    const filteredCount = await count.textContent();

    const menuButton = page.getByRole("button", { name: /toggle menu/i });
    if (await menuButton.isVisible()) {
      await menuButton.click();
    }
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "Blog" })
      .filter({ visible: true })
      .first()
      .click();

    await expect(page).toHaveURL("/blog");
    await expect(count).not.toHaveText(filteredCount ?? "");
  });

  test.describe("on a computer", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    test("should run the filters from the menu bar to the footer", async ({
      page,
    }) => {
      await page.goto("/blog");

      const [menu, panel, footer] = await Promise.all(
        [
          page.locator("nav").first(),
          page.getByRole("search"),
          page.locator("footer"),
        ].map((part) => part.boundingBox())
      );

      expect(Math.round(panel?.y ?? 0)).toBe(Math.round(menu?.height ?? -1));
      expect(Math.round((panel?.y ?? 0) + (panel?.height ?? 0))).toBe(
        Math.round(footer?.y ?? -1)
      );
    });

    test("should give the posts more room when the filters are hidden", async ({
      page,
    }) => {
      await page.goto("/blog");
      const list = page.locator("main ul");
      const width = (await list.boundingBox())?.width ?? 0;

      await page.getByRole("button", { name: "Hide filters" }).click();

      await expect(page.getByRole("searchbox")).toBeHidden();
      expect((await list.boundingBox())?.width).toBeGreaterThan(width + 200);
    });
  });

  test("should link to every post before more are asked for", async ({
    page,
  }) => {
    const html = await (await page.request.get("/blog")).text();
    const links = new Set(html.match(/href="\/posts\/[^"]+"/g));
    const [, total] = html.match(/(\d+)(?:<!-- -->| )*posts/) ?? [];

    expect(links.size).toBe(Number(total));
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
      await page.unrouteAll({ behavior: "ignoreErrors" });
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

    const drawings = await page
      .locator("a[href^='/posts/'] svg")
      .evaluateAll((covers) => covers.map((cover) => cover.innerHTML));

    expect(new Set(drawings).size).toBe(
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
