import { test, expect, type Locator, type Page } from "@playwright/test";

test.describe("Individual Post Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/blog");
    const postLink = page.locator("a[href^='/posts/']").first();
    await postLink.waitFor({ state: "visible" });
    await postLink.click();
    await page.waitForURL(/\/posts\/.+/);
    await page.locator("h1, h2").first().waitFor({ state: "visible" });
  });

  test("should display post title", async ({ page }) => {
    const title = page.locator("h1, h2").first();
    await expect(title).toBeVisible();

    const titleText = await title.textContent();
    expect(titleText).toBeTruthy();
    expect(titleText?.length).toBeGreaterThan(0);
  });

  [
    { topic: "engineer", slug: "the-three-day-wait", color: "29, 63, 196" },
    {
      topic: "think",
      slug: "the-knowledge-that-disappears",
      color: "245, 106, 29",
    },
  ].forEach(({ topic, slug, color }) => {
    test(`should give the headings of a post the colour of ${topic}`, async ({
      page,
    }) => {
      await page.goto(`/posts/${slug}`);

      await expect(page.locator(".topic-headings h2").first()).toHaveCSS(
        "color",
        `rgb(${color})`
      );
    });
  });

  [
    {
      topic: "manage",
      slug: "the-apprenticeship-gap",
      color: "224, 240, 255",
    },
    {
      topic: "lead",
      slug: "technical-due-diligence-checklist",
      color: "255, 204, 26",
    },
  ].forEach(({ topic, slug, color }) => {
    test(`should highlight the headings of a post in ${topic}, as text in its colour would be too faint`, async ({
      page,
    }) => {
      await page.goto(`/posts/${slug}`);
      const heading = page.locator(".topic-headings h2").first();

      await expect(heading).toHaveCSS("color", "rgb(6, 13, 38)");
      await expect(heading).toHaveCSS("text-decoration-color", `rgb(${color})`);
    });
  });

  test("should display post content", async ({ page }) => {
    const content = page.locator("article, [data-testid='post-body']");
    await expect(content.first()).toBeVisible();

    const text = await page.textContent("body");
    expect(text?.length).toBeGreaterThan(100);
  });

  test("should display post date", async ({ page }) => {
    const dateElement = page.locator("time");
    await expect(dateElement.first()).toBeVisible();
  });

  test("should have navigation back to blog", async ({ page }) => {
    const blogLink = page.getByRole("link", { name: /blog/i });
    const homeLink = page.getByRole("link", { name: /qual\.is/i });

    const blogCount = await blogLink.count();
    const homeCount = await homeLink.count();

    expect(blogCount + homeCount).toBeGreaterThan(0);
  });

  test("should have proper Open Graph meta tags", async ({ page }) => {
    const ogTitle = page.locator('meta[property="og:title"]').first();
    await expect(ogTitle).toHaveAttribute("content", /.+/);

    const ogImage = page.locator('meta[property="og:image"]').first();
    await expect(ogImage).toHaveAttribute("content", /.+/);

    const ogUrl = page.locator('meta[property="og:url"]').first();
    await expect(ogUrl).toHaveAttribute("content", /.+/);
  });

  test("should have proper Twitter Card meta tags", async ({ page }) => {
    const twitterCard = page.locator('meta[name="twitter:card"]').first();
    await expect(twitterCard).toHaveAttribute("content", /.+/);
  });

  function getTextPlace(text: Locator) {
    return text.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect().toJSON();
    });
  }

  function getBannerPlace(page: Page) {
    return page
      .locator("article div", { has: page.locator("h1") })
      .nth(1)
      .evaluate((banner) => banner.getBoundingClientRect().toJSON());
  }

  test("should show the date at the left, right above the banner", async ({
    page,
  }) => {
    await page.goto("/posts/leadership-and-management");

    const date = await getTextPlace(page.getByText(/^Published on/));
    const banner = await getBannerPlace(page);

    expect(date.left).toBeCloseTo(banner.left, 0);
    expect(banner.top - date.bottom).toBeGreaterThanOrEqual(0);
    expect(banner.top - date.bottom).toBeLessThan(date.height);
  });

  test("should show the author on the line above the date", async ({
    page,
  }) => {
    await page.goto("/posts/leadership-and-management");
    const getPlace = (locator: Locator) =>
      locator.evaluate((element) => element.getBoundingClientRect().toJSON());

    const author = await getPlace(page.getByText(/^By Sean/));
    const date = await getPlace(page.getByText(/^Published on/));

    expect(date.top).toBeGreaterThanOrEqual(author.bottom);
  });

  test("should show the author at the left, like the date", async ({
    page,
  }) => {
    await page.goto("/posts/leadership-and-management");

    const author = await getTextPlace(page.getByText(/^By Sean/).first());
    const date = await getTextPlace(page.getByText(/^Published on/));

    expect(author.left).toBeCloseTo(date.left, 0);
  });
});

test.describe("Reading a post", () => {
  const POST_WITH_SECTIONS = "/posts/leadership-and-management";
  const POST_WITH_WIDE_IMAGES = "/posts/industrial-revolution-of-software";
  const POST_WITH_INLINE_CODE = "/posts/making-better-decisions-with-adr";
  const POST_WITH_SHORT_LAST_SECTIONS = "/posts/my-macos-setup";
  const POST_WITH_SUBHEADINGS = "/posts/engineering-manager-first-90-day-okr";
  const LAPTOP = { width: 1280, height: 800 };
  const PHONE = { width: 390, height: 844 };

  function getReadingLine(page: Page) {
    return page.getByRole("navigation", { name: "Sections in this post" });
  }

  function getSectionLinks(page: Page) {
    return getReadingLine(page).getByRole("link");
  }

  function getArticleText(page: Page) {
    return page.getByRole("region", { name: "Article content" });
  }

  function getWidth(locator: Locator) {
    return locator.evaluate((element) => element.getBoundingClientRect().width);
  }

  function getTop(locator: Locator) {
    return locator.evaluate((element) => element.getBoundingClientRect().top);
  }

  async function scrollHeadingTo(distanceFromTop: number, heading: Locator) {
    await heading.evaluate(
      (element, distance) =>
        window.scrollBy({
          top: element.getBoundingClientRect().top - distance,
          behavior: "instant",
        }),
      distanceFromTop
    );
  }

  test("should keep lines to 80 characters or fewer", async ({ page }) => {
    await page.goto(POST_WITH_SECTIONS);

    const longestLine = await getArticleText(page).evaluate((article) => {
      const lineLengths = [...article.querySelectorAll("p")].map(
        (paragraph) => {
          const range = document.createRange();
          range.selectNodeContents(paragraph);
          const lineCount = new Set(
            [...range.getClientRects()].map(({ bottom }) => Math.round(bottom))
          ).size;
          return (paragraph.textContent ?? "").length / lineCount;
        }
      );
      return Math.max(...lineLengths);
    });

    expect(longestLine).toBeLessThanOrEqual(80);
  });

  test("should show inline code without backticks", async ({ page }) => {
    await page.goto(POST_WITH_INLINE_CODE);

    const surroundingContent = await getArticleText(page)
      .locator(":not(pre) > code")
      .first()
      .evaluate((code) =>
        ["::before", "::after"].map(
          (pseudoElement) => getComputedStyle(code, pseudoElement).content
        )
      );

    expect(surroundingContent.join("")).not.toContain("`");
  });

  test("should show pictures wider than the text on a large screen", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(POST_WITH_WIDE_IMAGES);
    const article = getArticleText(page);

    const pictureWidth = await getWidth(article.locator("img").first());
    const textWidth = await getWidth(article.locator("p").first());

    expect(pictureWidth).toBeGreaterThan(textWidth * 1.25);
  });

  test("should bring a section into view below the sticky bars when its dot is picked", async ({
    page,
  }) => {
    await page.goto(POST_WITH_SECTIONS);
    const heading = page.getByRole("heading", {
      name: "What's the Difference?",
    });

    await getSectionLinks(page).filter({ hasText: "Difference" }).click();

    await expect
      .poll(() =>
        heading.evaluate((element) => {
          const { left, top } = element.getBoundingClientRect();
          return top < 200 && element === document.elementFromPoint(left, top);
        })
      )
      .toBe(true);
  });

  test("should mark the picked section as current", async ({ page }) => {
    await page.goto(POST_WITH_SECTIONS);
    const link = getSectionLinks(page).filter({ hasText: "Difference" });

    await link.click();

    await expect(link).toHaveAttribute("aria-current", "location");
  });

  test("should mark a section once its heading is a third of the way down the page", async ({
    page,
  }) => {
    await page.setViewportSize(LAPTOP);
    await page.goto(POST_WITH_SECTIONS);
    const heading = page.getByRole("heading", {
      name: "What's the Difference?",
    });

    await scrollHeadingTo(300, heading);

    await expect(
      getSectionLinks(page).filter({ hasText: "Difference" })
    ).toHaveAttribute("aria-current", "location");
  });

  test("should mark the subheading being read in a long section", async ({
    page,
  }) => {
    await page.setViewportSize(LAPTOP);
    await page.goto(POST_WITH_SUBHEADINGS);

    await scrollHeadingTo(
      200,
      page.getByRole("heading", { name: "Objective 4" })
    );

    await expect(
      getSectionLinks(page).filter({ hasText: "Objective 4" })
    ).toHaveAttribute("aria-current", "location");
  });

  test("should show the whole line beside a post with many subheadings", async ({
    page,
  }) => {
    await page.setViewportSize(LAPTOP);
    await page.goto(POST_WITH_SUBHEADINGS);

    const hiddenHeight = await getReadingLine(page).evaluate(
      ({ scrollHeight, clientHeight }) => scrollHeight - clientHeight
    );

    expect(hiddenHeight).toBeLessThanOrEqual(1);
  });

  test("should name the subheading being read on a phone", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(POST_WITH_SUBHEADINGS);

    await scrollHeadingTo(
      200,
      page.getByRole("heading", { name: "Objective 4" })
    );

    await expect(getReadingLine(page).getByRole("paragraph")).toContainText(
      "Objective 4"
    );
  });

  test("should highlight the dot of the section on a phone while its subheading is read", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(POST_WITH_SUBHEADINGS);
    const highlight = "rgb(255, 204, 26)";

    await scrollHeadingTo(
      200,
      page.getByRole("heading", { name: "Objective 4" })
    );

    await expect(
      getSectionLinks(page)
        .filter({ hasText: "Example" })
        .locator(".rounded-full")
    ).toHaveCSS("background-color", highlight);
  });

  test("should give only the sections a dot on a phone", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(POST_WITH_SUBHEADINGS);

    await expect(getSectionLinks(page).last()).toBeVisible();

    await expect(
      getSectionLinks(page).filter({ hasText: "Objective" })
    ).toHaveCount(0);
  });

  test("should draw the line through a long section on a phone", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(POST_WITH_SUBHEADINGS);

    await scrollHeadingTo(
      200,
      page.getByRole("heading", { name: "Objective 4" })
    );

    await expect(
      getReadingLine(page)
        .getByRole("listitem", { includeHidden: true })
        .filter({ hasText: /^Objective 1/ })
        .locator(".origin-left")
    ).toBeVisible();
  });

  test("should list only the sections to a screen reader on a phone", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(POST_WITH_SUBHEADINGS);

    const sectionCount = await getSectionLinks(page).count();

    await expect(getReadingLine(page).getByRole("listitem")).toHaveCount(
      sectionCount
    );
  });

  test("should keep the line visible in a dark high-contrast theme", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === "webkit", "WebKit has no high-contrast themes");
    await page.emulateMedia({ colorScheme: "dark", forcedColors: "active" });
    await page.goto(POST_WITH_SECTIONS);
    const getBackground = (locator: Locator) =>
      locator.evaluate((element) => getComputedStyle(element).backgroundColor);

    const lineColor = await getBackground(
      getReadingLine(page).locator(".origin-left").first()
    );

    expect(lineColor).not.toBe(await getBackground(page.locator("body")));
  });

  test("should not paint over the headings in a high-contrast theme", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === "webkit", "WebKit has no high-contrast themes");
    await page.emulateMedia({ forcedColors: "active" });

    await page.goto(POST_WITH_SECTIONS);

    await expect(page.locator(".topic-headings h2").first()).toHaveCSS(
      "text-decoration-line",
      "none"
    );
  });

  test("should return to the post when the reader goes back after picking a section", async ({
    page,
  }) => {
    await page.goto(POST_WITH_SECTIONS);
    const title = page.getByRole("heading", { level: 1 });
    const link = getSectionLinks(page).filter({ hasText: "Difference" });
    await link.click();
    await expect(page).toHaveURL(/#whats-the-difference$/);
    await expect(link).toHaveAttribute("aria-current", "location");

    await page
      .getByRole("link", { name: /Previous post/ })
      .last()
      .click();
    await expect(title).not.toContainText("Leadership and Management");
    await page.goBack();

    await expect(title).toContainText("Leadership and Management");
  });

  test("should mark a picked section that is too close to the end to reach the top", async ({
    page,
  }) => {
    await page.setViewportSize(LAPTOP);
    await page.goto(POST_WITH_SHORT_LAST_SECTIONS);
    const lateLink = getSectionLinks(page).nth(-3);
    const lateHeading = page.getByRole("heading", {
      name: await lateLink.innerText(),
    });

    await lateLink.click();
    await expect.poll(() => getTop(lateHeading)).toBeLessThan(100);

    await expect(lateLink).toHaveAttribute("aria-current", "location");
  });

  test("should keep the time left on screen while scrolling", async ({
    page,
  }) => {
    await page.goto(POST_WITH_SECTIONS);

    await getArticleText(page)
      .locator("h3")
      .first()
      .evaluate((heading) => heading.scrollIntoView({ behavior: "instant" }));

    await expect
      .poll(() =>
        page.getByText(/^\d+ min left$/).evaluate((element) => {
          const { left, top } = element.getBoundingClientRect();
          return element === document.elementFromPoint(left + 1, top + 1);
        })
      )
      .toBe(true);
  });

  test("should finish the post when the end dot is picked", async ({
    page,
  }) => {
    await page.goto(POST_WITH_SECTIONS);
    const endLink = getSectionLinks(page).last();

    await endLink.click();

    await expect(page.getByText("Finished", { exact: true })).toBeVisible();
    await expect(endLink).toHaveAttribute("aria-current", "location");
  });

  test("should return to the reader's place in a post when they go back", async ({
    page,
  }) => {
    await page.goto(POST_WITH_SECTIONS);
    await page.evaluate(() => window.scrollTo(0, 2500));
    await page.getByRole("link", { name: "qual.is" }).first().click();
    await expect(page).toHaveURL("/");
    await page.evaluate(() => window.scrollTo(0, 600));

    await page.goBack();

    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(2000);
  });

  test("should return to the reader's place when they go back on the way to a section", async ({
    page,
  }) => {
    await page.goto(POST_WITH_SECTIONS);
    const link = getSectionLinks(page).last();
    await expect(link).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 1500));
    const getPlace = () => page.evaluate(() => Math.round(window.scrollY));
    await expect.poll(getPlace).toBe(1500);

    await link.evaluate(async (element: HTMLAnchorElement) => {
      element.click();
      await new Promise((resolve) => setTimeout(resolve, 150));
      window.history.back();
    });
    await page.waitForTimeout(1000);

    expect(await getPlace()).toBe(1500);
  });

  test("should continue from the picked section when the reader uses the keyboard", async ({
    page,
  }) => {
    await page.goto(POST_WITH_SECTIONS);

    const link = getSectionLinks(page).filter({ hasText: "Difference" });
    const heading = page.getByRole("heading", {
      name: "What's the Difference?",
    });

    await expect(async () => {
      await link.press("Enter");
      await expect(heading).toBeFocused({ timeout: 1000 });
    }).toPass({ timeout: 15000 });
  });

  test("should give the text the full width of a printed page", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1100, height: 800 });
    await page.goto(POST_WITH_SECTIONS);

    await page.emulateMedia({ media: "print" });

    expect(
      await getWidth(getArticleText(page).locator("p").first())
    ).toBeGreaterThan(600);
  });

  test("should let the line scroll away on a short screen", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto(POST_WITH_SECTIONS);

    await page.evaluate(() => window.scrollTo(0, 2500));

    await expect(page.getByText(/^\d+ min left$/)).not.toBeInViewport();
  });

  test("should finish the line at the end of the post", async ({ page }) => {
    await page.goto(POST_WITH_SECTIONS);

    await page
      .getByRole("navigation", { name: "Post navigation" })
      .last()
      .evaluate((navigation) =>
        navigation.scrollIntoView({ behavior: "instant", block: "end" })
      );

    await expect(page.getByText("Finished", { exact: true })).toBeVisible();
  });

  test("should open a related post from the end of a post", async ({
    page,
  }) => {
    await page.goto(POST_WITH_SECTIONS);
    const relatedPost = page
      .getByRole("navigation", { name: "Related posts" })
      .getByRole("link")
      .first();
    const relatedTitle = await relatedPost.innerText();

    await relatedPost.click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      relatedTitle,
      { timeout: 15000 }
    );
  });
});
