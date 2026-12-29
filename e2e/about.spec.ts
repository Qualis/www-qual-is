import { test, expect, type Locator, type Page } from "@playwright/test";
import { faqs } from "../src/app/about/faqs";
import { getTabKey } from "./keyboard";

const LAPTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 664 };
const SMALL_PHONE = { width: 320, height: 568 };
const TALL_PHONE = { width: 390, height: 1200 };
const QUESTION = faqs[0]?.question as string;
const ANSWER = faqs[0]?.answer as string;

function getMilestones(page: Page) {
  return page.locator("section", {
    has: page.getByRole("heading", { name: "What you get, and when" }),
  });
}

function getStops(page: Page) {
  return page.locator(".milestones-stop");
}

async function getPlaceOfCards(page: Page) {
  const section = await getMilestones(page).boundingBox();
  const cards = await getMilestones(page).getByRole("list").boundingBox();
  return { ...cards, y: Math.round((cards?.y ?? 0) - (section?.y ?? 0)) };
}

function getPace(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

function getAnimationCount(page: Page) {
  return getMilestones(page).evaluate(
    (milestones) =>
      milestones
        .getAnimations({ subtree: true })
        .filter(({ playState }) => playState !== "finished").length
  );
}

async function waitForHeldDrawing(page: Page) {
  await expect.poll(() => getAnimationCount(page)).toBe(0);
  await expect(getStops(page).last()).toBeHidden();
}

function getSlidingCount(page: Page) {
  return getMilestones(page).evaluate(
    (milestones) =>
      Array.from(milestones.querySelectorAll(".milestones-mark")).filter(
        (mark) => mark.getAnimations().length > 0
      ).length
  );
}

function getLitWeeks(page: Page) {
  return page.locator(".milestones-progress span").evaluateAll((weeks) =>
    weeks.flatMap((dot, week) => {
      const { left, top, width, height } = dot.getBoundingClientRect();
      const isLit = document
        .elementsFromPoint(left + width / 2, top + height / 2)
        .includes(dot);
      return isLit ? [week] : [];
    })
  );
}

function getAnswerSwitch(page: Page) {
  return page.getByRole("checkbox", { name: QUESTION });
}

function scrollToTop(target: Locator) {
  return target.evaluate((element) =>
    element.scrollIntoView({ block: "start", behavior: "instant" })
  );
}

function getGapsBetweenLinesAndDots(page: Page) {
  return getMilestones(page).evaluate((milestones) => {
    const getCentre = (element: Element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return { x: left + width / 2, y: top + height / 2 };
    };
    const cardDots = milestones.querySelectorAll(".milestones-landing");
    return Array.from(
      milestones.querySelectorAll(".milestones-mark"),
      (mark, order) => {
        const line = mark.querySelector("path") as SVGPathElement;
        const toScreen = line.getScreenCTM() as DOMMatrix;
        const getGap = (distance: number, dot: Element) => {
          const end = line.getPointAtLength(distance).matrixTransform(toScreen);
          const { x, y } = getCentre(dot);
          return Math.hypot(end.x - x, end.y - y);
        };
        return Math.max(
          getGap(0, mark.querySelector(".milestones-stop") as Element),
          getGap(line.getTotalLength(), cardDots.item(order))
        );
      }
    );
  });
}

test.describe("About Page", () => {
  test("should load about page with main heading", async ({ page }) => {
    await page.goto("/about");

    await expect(page).toHaveTitle(/qual\.is/i);

    const mainHeading = page.getByRole("heading", {
      name: /sean van osselaer.*fractional cto/i,
    });
    await expect(mainHeading).toBeVisible();
  });

  async function getScrolledDistances(page: Page) {
    const layers = [
      page.locator(".statement-circle"),
      page.locator("h1"),
      page.getByText("Technical Strategy & Team Scaling"),
    ];
    const getTops = () =>
      Promise.all(
        layers.map(async (layer) => (await layer.boundingBox())?.y ?? 0)
      );
    const before = await getTops();
    await page.evaluate(async () => {
      window.scrollTo({ top: 200, behavior: "instant" });
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );
    });
    const after = await getTops();
    return before.map((top, index) => Math.round(top - (after.at(index) ?? 0)));
  }

  for (const [name, viewport] of [
    ["laptop", LAPTOP],
    ["phone", PHONE],
  ] as const) {
    test(`should scroll the circle slowest and the heading a little slower than the page on a ${name}`, async ({
      page,
      browserName,
    }) => {
      test.skip(
        browserName === "firefox",
        "Firefox has no animations that follow the scroll yet"
      );
      await page.setViewportSize(viewport);
      await page.goto("/about");

      const [circle = 0, heading = 0, text] = await getScrolledDistances(page);

      expect(circle).toBeLessThan(120);
      expect(heading).toBeGreaterThan(165);
      expect(heading).toBeLessThan(185);
      expect(text).toBe(200);
    });
  }

  test("should scroll the circle with the page when reduced motion is requested", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/about");

    expect(await getScrolledDistances(page)).toEqual([200, 200, 200]);
  });

  test("should display profile image", async ({ page }) => {
    await page.goto("/about");

    const profileImage = page.getByAltText(/sean van osselaer/i);
    await expect(profileImage).toBeVisible();
  });

  test("should show the logo of every company", async ({ page }) => {
    await page.goto("/about");
    const logos = page
      .getByRole("region", { name: "Companies I've worked for and with" })
      .getByRole("img");

    await expect(logos).toHaveCount(10);
    for (const logo of await logos.all()) {
      await logo.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          logo.evaluate((image: HTMLImageElement) => image.naturalWidth)
        )
        .toBeGreaterThan(0);
    }
  });

  test("should display subtitle", async ({ page }) => {
    await page.goto("/about");

    const subtitle = page.getByText(/technical strategy & team scaling/i);
    await expect(subtitle).toBeVisible();
  });

  test("should display introduction paragraphs", async ({ page }) => {
    await page.goto("/about");

    const introParagraph = page.getByText(
      /growing companies face challenges when scaling/i
    );
    await expect(introParagraph).toBeVisible();
  });

  test("should display technical expertise section", async ({ page }) => {
    await page.goto("/about");

    const expertiseHeading = page.getByRole("heading", {
      name: "Technical Expertise",
    });
    await expect(expertiseHeading).toBeVisible();

    await expect(page.getByText(/languages & frameworks/i)).toBeVisible();
    await expect(page.getByText(/cloud & infrastructure/i)).toBeVisible();
    await expect(page.getByText(/architecture & systems/i)).toBeVisible();
    await expect(page.getByText(/process & leadership/i)).toBeVisible();
  });

  test("should display approach and philosophy section", async ({ page }) => {
    await page.goto("/about");

    const approachHeading = page.getByRole("heading", {
      name: "Approach & Philosophy",
    });
    await expect(approachHeading).toBeVisible();

    await expect(
      page.getByText(/connecting technical & human systems/i)
    ).toBeVisible();
  });

  test("should display all FAQ items", async ({ page }) => {
    await page.goto("/about");

    const faqHeading = page.getByRole("heading", {
      name: "Frequently Asked Questions",
    });
    await expect(faqHeading).toBeVisible();

    await expect(page.getByText(/what is a fractional cto/i)).toBeVisible();
    await expect(
      page.getByText(/how does fractional cto work vs full-time hiring/i)
    ).toBeVisible();
    await expect(
      page.getByText(/what size companies benefit most/i)
    ).toBeVisible();
    await expect(page.getByText(/how do you measure success/i)).toBeVisible();
    await expect(
      page.getByText(/what's the typical engagement timeline/i)
    ).toBeVisible();
  });

  test("should display CTA section", async ({ page }) => {
    await page.goto("/about");

    const ctaHeading = page.getByRole("heading", {
      name: /ready to transform your engineering organization/i,
    });
    await expect(ctaHeading).toBeVisible();
  });

  for (const location of ["About introduction", "About"]) {
    test(`should open the contact dialog from the button recorded as '${location}'`, async ({
      page,
    }) => {
      await page.goto("/about");

      await page
        .locator(
          `[data-umami-event="Reach out"][data-umami-event-location="${location}"]`
        )
        .click();

      await expect(page.getByRole("dialog")).toBeVisible();
    });
  }

  test("should have proper navigation back to home", async ({ page }) => {
    await page.goto("/about");

    await page
      .getByRole("link", { name: /qual\.is/i })
      .first()
      .click();

    await expect(page).toHaveURL("/");
  });

  test("should display all technical expertise categories", async ({
    page,
  }) => {
    await page.goto("/about");

    await expect(page.getByText(/python, typescript, clojure/i)).toBeVisible();
    await expect(page.getByText(/aws, gcp, azure/i)).toBeVisible();
    await expect(page.getByText(/microservices, apis/i)).toBeVisible();
    await expect(page.getByText(/agile, lean, devops/i)).toBeVisible();
  });

  test("should have proper section structure", async ({ page }) => {
    await page.goto("/about");

    const sections = page.locator("section");
    await sections.first().waitFor({ state: "visible" });
    const sectionCount = await sections.count();

    expect(sectionCount).toBeGreaterThanOrEqual(5);
  });

  test("should have accessible navigation", async ({ page }) => {
    await page.goto("/about");

    const menuButton = page.getByRole("button", { name: /toggle menu/i });
    if (await menuButton.isVisible()) {
      await expect(menuButton).toHaveAttribute("aria-label", "Toggle menu");
    }
  });

  test("should have proper meta tags for SEO", async ({ page }) => {
    await page.goto("/about");

    const metaDescription = page.locator('meta[name="description"]');
    await expect(metaDescription).toHaveAttribute("content", /.+/);
  });

  test("should render properly on mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/about");

    const mainHeading = page.getByRole("heading", {
      name: /sean van osselaer.*fractional cto/i,
    });
    await expect(mainHeading).toBeVisible();

    const profileImage = page.getByAltText(/sean van osselaer/i);
    await expect(profileImage).toBeVisible();
  });

  test("should have working theme switcher", async ({ page }) => {
    await page.goto("/about");

    const themeSwitcher = page.getByRole("button", {
      name: /^Theme: /,
    });
    await expect(themeSwitcher).toBeVisible();
  });

  test("should display approach philosophy content", async ({ page }) => {
    await page.goto("/about");

    await expect(
      page.getByText(/my approach centers on connecting/i)
    ).toBeVisible();
    await expect(
      page.getByText(/every engagement follows a data-driven methodology/i)
    ).toBeVisible();
  });

  test("should have proper heading hierarchy", async ({ page }) => {
    await page.goto("/about");

    const h1 = page.locator("h1");
    const h1Count = await h1.count();
    expect(h1Count).toBeGreaterThan(0);

    const h2Elements = page.locator("h2");
    const h2Count = await h2Elements.count();
    expect(h2Count).toBeGreaterThan(0);
  });

  test("should fit a small phone without scrolling sideways", async ({
    page,
  }) => {
    await page.setViewportSize(SMALL_PHONE);
    await page.goto("/about");

    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      )
    ).toBe(0);
  });

  test("should fit a phone when its text is twice as large", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/about");

    await page.addStyleTag({ content: "html { font-size: 200% }" });

    expect(
      await page
        .locator("main")
        .evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth)
    ).toBe(0);
  });

  test.describe("milestones", () => {
    test("should hold the drawing until the milestones are scrolled into view", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");
      await waitForHeldDrawing(page);

      await scrollToTop(getMilestones(page));

      await expect(getStops(page).last()).toBeVisible();
    });

    test("should draw the line when a pace is chosen while the line is out of view", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");
      await waitForHeldDrawing(page);
      await getPace(page, "1 day").evaluate((pace) =>
        pace.scrollIntoView({ block: "end", behavior: "instant" })
      );

      await getPace(page, "1 day").click();

      await expect(getStops(page).last()).toBeVisible();
    });

    test("should light the weeks one after another", async ({ page }) => {
      await page.setViewportSize(LAPTOP);
      await page.goto("/about");
      await waitForHeldDrawing(page);
      await scrollToTop(getMilestones(page));
      await expect.poll(() => getAnimationCount(page)).toBeGreaterThan(0);

      await getMilestones(page).evaluate((milestones) =>
        milestones.getAnimations({ subtree: true }).forEach((drawing) => {
          drawing.pause();
          drawing.currentTime = 650;
        })
      );

      expect(await getLitWeeks(page)).toEqual([0, 1, 2, 3]);
    });

    test("should not make the line jump when a pace is chosen while it is drawn", async ({
      page,
    }) => {
      await page.setViewportSize(LAPTOP);
      await page.goto("/about");
      await waitForHeldDrawing(page);
      await scrollToTop(getMilestones(page));
      await expect
        .poll(async () => (await getLitWeeks(page)).length)
        .toBeGreaterThan(4);

      await page.evaluate(() =>
        document.getAnimations().forEach((drawing) => drawing.pause())
      );
      const litWeekCount = (await getLitWeeks(page)).length;

      await getPace(page, "1 day").evaluate(async (pace: HTMLButtonElement) => {
        pace.click();
        await new Promise((resolve) => setTimeout(resolve));
        document
          .getAnimations()
          .filter(({ playState }) => playState !== "paused")
          .forEach((slide) => {
            slide.pause();
            slide.currentTime = 0;
          });
      });

      const change = (await getLitWeeks(page)).length - litWeekCount;
      expect(Math.abs(change)).toBeLessThanOrEqual(1);
    });

    test("should finish the drawing within five seconds", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");
      await waitForHeldDrawing(page);

      await scrollToTop(getMilestones(page));
      await expect.poll(() => getAnimationCount(page)).toBeGreaterThan(0);

      await expect
        .poll(() => getAnimationCount(page), { timeout: 5000 })
        .toBe(0);
    });

    test("should name what a client has before anything is drawn", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");
      await waitForHeldDrawing(page);

      await expect(
        page.getByText("A list of urgent risks, each with an owner")
      ).toBeVisible();
    });

    test("should show the finished line when reduced motion is requested", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(PHONE);

      await page.goto("/about");

      await expect(getStops(page).last()).toBeVisible();
      expect(await getAnimationCount(page)).toBe(0);
    });

    test("should slide the milestones to their new weeks", async ({ page }) => {
      await page.goto("/about");
      await scrollToTop(getMilestones(page));
      await expect(getStops(page).last()).toBeVisible();
      expect(await getSlidingCount(page)).toBe(0);

      await getPace(page, "1 day").click();

      expect(await getSlidingCount(page)).toBe(4);
    });

    test("should not move anything on a new pace when reduced motion is requested", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/about");

      await getPace(page, "1 day").click();
      await expect(page.getByText("By week 26")).toBeVisible();

      expect(await getAnimationCount(page)).toBe(0);
    });

    for (const [name, size] of Object.entries({
      phone: TALL_PHONE,
      laptop: LAPTOP,
    })) {
      test(`should light the line only as far as the last milestone on a ${name}`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize(size);
        await page.goto("/about");
        await scrollToTop(getMilestones(page));

        const weeksBeforeTheLastMilestone = (await getLitWeeks(page)).filter(
          (week) => week !== 13
        );

        expect(weeksBeforeTheLastMilestone).toEqual([
          0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
        ]);
      });

      for (const pace of ["1 day", "2 days", "3 days"]) {
        test(`should connect every milestone to its card at ${pace} a week on a ${name}`, async ({
          page,
        }) => {
          await page.emulateMedia({ reducedMotion: "reduce" });
          await page.setViewportSize(size);
          await page.goto("/about");

          await getPace(page, pace).click();
          await expect(getPace(page, pace)).toHaveAttribute(
            "aria-pressed",
            "true"
          );

          const gaps = await getGapsBetweenLinesAndDots(page);
          expect(gaps).toHaveLength(4);
          expect(Math.max(...gaps)).toBeLessThan(2);
        });
      }

      test(`should keep the cards in place when the explanation gets longer on a ${name}`, async ({
        page,
      }) => {
        await page.setViewportSize(size);
        await page.goto("/about");
        await getPace(page, "1 day").click();
        const before = await getPlaceOfCards(page);

        await getPace(page, "3 days").click();
        await expect(page.getByText("in 9 weeks")).toBeVisible();

        expect(await getPlaceOfCards(page)).toEqual(before);
      });
    }

    test("should print the finished line", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");
      await waitForHeldDrawing(page);

      await page.emulateMedia({ media: "print" });

      await expect(getStops(page).last()).toBeVisible();
    });

    test("should promise the same as the post that it links to", async ({
      page,
    }) => {
      await page.goto("/about");
      const results = await getMilestones(page)
        .locator("li p")
        .allTextContents();

      await getMilestones(page).getByRole("link").click();
      await expect(page).toHaveURL(/\/posts\/fractional-cto-first-90-days$/);

      await expect(page.locator("article td").getByText(/^[A-Z]/)).toHaveText(
        results
      );
    });
  });

  test.describe("questions", () => {
    test("should open an answer on a phone when its question is tapped", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");
      await expect(page.getByText(ANSWER)).toBeHidden();

      await getAnswerSwitch(page).click();

      await expect(page.getByText(ANSWER)).toBeVisible();
    });

    test("should open an answer on a phone even when scripts do not load", async ({
      page,
    }) => {
      await page.route(/\/_next\/.*\.js/, (route) => route.abort());
      await page.setViewportSize(PHONE);
      await page.goto("/about");

      await getAnswerSwitch(page).click();

      await expect(page.getByText(ANSWER)).toBeVisible();
    });

    test("should leave an answer open when its text is tapped", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");
      await getAnswerSwitch(page).click();

      await page.getByText(ANSWER).click();

      await expect(page.getByText(ANSWER)).toBeVisible();
    });

    test("should outline a question reached by keyboard on a phone", async ({
      page,
      browserName,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");
      await getMilestones(page).getByRole("link").focus();

      await page.keyboard.press(getTabKey(browserName));

      await expect(page.getByRole("heading", { name: QUESTION })).toHaveCSS(
        "outline-style",
        "solid"
      );
    });

    test("should not hide a question reached backwards by keyboard behind the header", async ({
      page,
      browserName,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(PHONE);
      await page.goto("/about");
      await page.locator('[data-umami-event-location="About"]').focus();

      for (const { question } of [...faqs].reverse()) {
        await page.keyboard.press(`Shift+${getTabKey(browserName)}`);
        const answerSwitch = page.getByRole("checkbox", { name: question });
        await expect(answerSwitch).toBeFocused();
        await expect
          .poll(async () => {
            const header = await page.locator("nav").first().boundingBox();
            const card = await answerSwitch.boundingBox();
            const headerBottom =
              (header?.y as number) + (header?.height as number);
            return (
              (card?.y as number) + (card?.height as number) / 2 - headerBottom
            );
          })
          .toBeGreaterThan(0);
      }
    });

    test("should hide every answer on a laptop at first", async ({ page }) => {
      await page.setViewportSize(LAPTOP);
      await page.goto("/about");

      for (const { answer } of faqs) {
        await expect(page.getByText(answer)).toBeHidden();
      }
    });

    test("should open an answer on a laptop when its question is clicked", async ({
      page,
    }) => {
      await page.setViewportSize(LAPTOP);
      await page.goto("/about");

      await getAnswerSwitch(page).click();
      await page.mouse.move(0, 0);

      await expect(page.getByText(ANSWER)).toBeVisible();
    });

    test("should show an answer only while the mouse is on the questions", async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "Phones have no mouse");
      await page.setViewportSize(LAPTOP);
      await page.goto("/about");

      await expect(async () => {
        await page.mouse.move(0, 0);
        await getAnswerSwitch(page).hover();
        await expect(page.getByText(ANSWER)).toBeVisible({ timeout: 1000 });
      }).toPass();
      await page.mouse.move(0, 0);

      await expect(page.getByText(ANSWER)).toBeHidden();
    });

    test("should print every answer", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");

      await page.emulateMedia({ media: "print" });

      for (const { answer } of faqs) {
        await expect(page.getByText(answer)).toBeVisible();
      }
    });
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("should show every answer on a phone", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");

      for (const { answer } of faqs) {
        await expect(page.getByText(answer)).toBeVisible();
      }
    });

    test("should show the milestones without asking for a pace", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/about");

      await expect(page.getByText("By week 13")).toBeVisible();
      await expect(page.getByText("How many days a week?")).toBeHidden();
    });
  });
});
