import { test, expect, type Locator, type Page } from "@playwright/test";
import { challenges } from "../src/app/_components/challenges";
import { getTabKey } from "./keyboard";

const LAPTOP = { width: 1280, height: 720 };
const PHONE = { width: 390, height: 664 };
const SMALL_PHONE = { width: 320, height: 568 };
const NARROW_WINDOW = { width: 300, height: 568 };
const BROWSER_NOTES = [
  "preloaded with link preload was not used within",
  "execution of microtasks on this page was reordered",
];

const problems = challenges.flatMap((challenge) => challenge.problems);
const [cardAbove, cardToRead] = challenges;

function getHero(page: Page) {
  return page.locator("section:has(canvas)");
}

function getSkyPicture(page: Page) {
  return getHero(page)
    .locator("canvas")
    .evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
}

async function isSkyMoving(page: Page) {
  const before = await getSkyPicture(page);
  await page.waitForTimeout(300);
  return before !== (await getSkyPicture(page));
}

function waitForNextFrames(page: Page) {
  return page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  );
}

function getSkyColor(page: Page, point: { x: number; y: number }) {
  return getHero(page)
    .locator("canvas")
    .evaluate((element, { x, y }) => {
      const canvas = element as HTMLCanvasElement;
      const { left, top, width } = canvas.getBoundingClientRect();
      const pixelRatio = canvas.width / width;
      const [red = 0, green = 0, blue = 0] = canvas
        .getContext("2d")
        ?.getImageData(
          Math.round((x - left) * pixelRatio),
          Math.round((y - top) * pixelRatio),
          1,
          1
        ).data as Uint8ClampedArray;
      return red > 200 && green > 150 && blue < 100 ? "yellow" : "sky";
    }, point);
}

function countYellowAboveSvo(page: Page) {
  return getHero(page).evaluate((hero) => {
    const canvas = hero.querySelector("canvas") as HTMLCanvasElement;
    const slot = hero.querySelector(".night-sky-text + div") as HTMLElement;
    const pixelRatio = canvas.width / canvas.offsetWidth;
    const slotTop =
      slot.getBoundingClientRect().top - hero.getBoundingClientRect().top;
    const { data } = canvas
      .getContext("2d")
      ?.getImageData(
        0,
        Math.round((slotTop - 30) * pixelRatio),
        canvas.width,
        Math.round(45 * pixelRatio)
      ) as ImageData;
    return Array.from({ length: data.length / 4 }, (_, pixel) =>
      data.slice(pixel * 4, pixel * 4 + 3)
    ).filter(([red = 0, , blue = 0]) => red > 170 && blue < 100).length;
  });
}

async function scrollToSvo(page: Page) {
  await page.setViewportSize(PHONE);
  await page.goto("/");
  await expect.poll(() => isSkyMoving(page)).toBe(true);
  await page.evaluate(() => window.scrollTo({ top: 200, behavior: "instant" }));
}

function getHoverColors(button: Locator) {
  return button.evaluate((element) => {
    const { backgroundColor, borderTopColor, color } =
      getComputedStyle(element);
    return { backgroundColor, borderTopColor, color };
  });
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

async function tap(page: Page, locator: Locator) {
  const { x, y } = await getCentre(locator);
  await page.mouse.click(x, y);
}

function getProblem(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

function getServiceLines(page: Page) {
  return page.locator("#services path[pathLength='1']");
}

function getCardText(page: Page) {
  return page.getByText(cardToRead?.description as string);
}

function getReadMore(page: Page, title: string) {
  return page.getByRole("checkbox", { name: `Read more: ${title}` });
}

async function openCard(page: Page, title: string) {
  const readMore = getReadMore(page, title);
  await readMore.scrollIntoViewIfNeeded();
  await tap(page, readMore);
}

function getControls(page: Page) {
  return page.locator("#services li :is(button, input):visible");
}

function getClosingReachOut(page: Page) {
  return page.locator("[data-umami-event-location='Services']");
}

function getClosingSection(page: Page) {
  return page.getByRole("region", {
    name: "Ready to scale your engineering team?",
  });
}

function getScrollPosition(page: Page) {
  return page.evaluate(() => Math.round(window.scrollY));
}

function scrollToWindowBottom(locator: Locator, distance: number) {
  return locator.evaluate(
    (element, pixels) =>
      window.scrollBy({
        top:
          element.getBoundingClientRect().bottom - window.innerHeight + pixels,
        behavior: "instant",
      }),
    distance
  );
}

function getPicksBar(page: Page) {
  return page
    .locator(".picks-bar")
    .getByText(/^\d+ picks? in your message$/)
    .locator("..");
}

function getDistancesFromLineEnds(page: Page, dots: readonly string[]) {
  return getServiceLines(page).evaluate((line, names) => {
    const path = line as SVGPathElement;
    const toScreen = path.getScreenCTM() as DOMMatrix;
    return [0, path.getTotalLength()].map((length, index) => {
      const end = path.getPointAtLength(length).matrixTransform(toScreen);
      const dot = document
        .querySelector(`[data-dot="${names.at(index)}"]`)
        ?.getBoundingClientRect() as DOMRect;
      return Math.round(
        Math.hypot(
          end.x - dot.x - dot.width / 2,
          end.y - dot.y - dot.height / 2
        )
      );
    });
  }, dots);
}

function getLatestPosts(page: Page) {
  return page.getByRole("region", { name: "Latest Posts" });
}

function getLatestCovers(page: Page) {
  return getLatestPosts(page)
    .getByRole("link")
    .filter({ has: page.getByRole("heading", { level: 3 }) });
}

function getWidthAddedByLongWord(page: Page) {
  return getLatestCovers(page)
    .first()
    .evaluate((cover) => {
      const { width } = cover.getBoundingClientRect();
      const title = cover.querySelector("h3") as HTMLElement;
      title.textContent = "Geschwindigkeitsbegrenzungsverordnung";
      return cover.getBoundingClientRect().width - width;
    });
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

  test("should scroll smoothly from the menu to how I help", async ({
    page,
  }) => {
    await page.setViewportSize(LAPTOP);
    await page.goto("/");
    await page.evaluate(() => {
      const places: number[] = [];
      Object.assign(window, { places });
      window.addEventListener("scroll", () => places.push(window.scrollY));
    });

    await page
      .getByRole("navigation")
      .getByRole("link", { name: "How I help" })
      .click();

    await expect(
      page.getByRole("heading", { name: "How I help as your fractional CTO" })
    ).toBeInViewport();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const { places } = window as unknown as { places: number[] };
          const end = Math.max(...places);
          return places.filter((place) => place > 0 && place < end).length;
        })
      )
      .toBeGreaterThan(0);
  });

  for (const [name, viewport] of [
    ["phone", { width: 375, height: 667 }],
    ["laptop", { width: 1024, height: 768 }],
  ] as const) {
    test(`should show nothing of the hero below the header at how I help on a ${name}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");

      await page
        .locator("main")
        .getByRole("link", { name: "How I help" })
        .click();

      await expect
        .poll(() =>
          page.evaluate(() => {
            const [header, services, heading] = [
              "nav",
              "#services",
              "#services h2",
            ].map((part) =>
              (
                document.querySelector(part) as HTMLElement
              ).getBoundingClientRect()
            ) as [DOMRect, DOMRect, DOMRect];
            return {
              isHeroHidden: services.top <= header.bottom,
              isHeadingShown: heading.top > header.bottom,
            };
          })
        )
        .toEqual({ isHeroHidden: true, isHeadingShown: true });
    });
  }

  test("should return to the top when the visitor goes back on the way to how I help", async ({
    page,
  }) => {
    await page.goto("/");

    await page
      .locator("main")
      .getByRole("link", { name: "How I help" })
      .evaluate(async (element: HTMLAnchorElement) => {
        element.click();
        await new Promise((resolve) => setTimeout(resolve, 150));
        window.history.back();
      });
    await page.waitForTimeout(1000);

    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  async function getScrolledDistances(page: Page) {
    const layers = [
      page.locator(".night-sky canvas"),
      page.locator(".night-sky h1"),
      page.locator("#services"),
    ];
    const getTops = () =>
      Promise.all(
        layers.map(async (layer) => (await layer.boundingBox())?.y ?? 0)
      );
    const before = await getTops();
    await page.evaluate(() =>
      window.scrollTo({ top: 300, behavior: "instant" })
    );
    await waitForNextFrames(page);
    const after = await getTops();
    return before.map((top, index) => Math.round(top - (after.at(index) ?? 0)));
  }

  test("should scroll the sky slowest and the text a little slower than the page", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName === "firefox",
      "Firefox has no animations that follow the scroll yet"
    );
    await page.setViewportSize(LAPTOP);
    await page.goto("/");

    expect(await getScrolledDistances(page)).toEqual([90, 210, 300]);
  });

  for (const [name, viewport, distances] of [
    ["phone", PHONE, [210, 278, 300]],
    ["phone held sideways", { width: 844, height: 390 }, [255, 300, 300]],
  ] as const) {
    test(`should scroll the sky a little slower than the page on a ${name}`, async ({
      page,
      browserName,
    }) => {
      test.skip(
        browserName === "firefox",
        "Firefox has no animations that follow the scroll yet"
      );
      await page.setViewportSize(viewport);
      await page.goto("/");

      const scrolled = await getScrolledDistances(page);

      distances.forEach((distance, layer) =>
        expect(Math.abs((scrolled.at(layer) ?? 0) - distance)).toBeLessThan(3)
      );
    });
  }

  test("should scroll everything together when reduced motion is requested", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(LAPTOP);
    await page.goto("/");

    expect(await getScrolledDistances(page)).toEqual([300, 300, 300]);
  });

  test("should keep the reader's place when Escape closes the menu", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    await page.getByRole("button", { name: "Toggle menu" }).click();
    const aboutLink = page.locator("#site-menu").getByRole("link", {
      name: "About",
    });
    await aboutLink.evaluate((link) => {
      window.scrollTo({ top: 1500, behavior: "instant" });
      link.focus({ preventScroll: true });
    });
    const getPlace = () =>
      page
        .locator("#services")
        .evaluate((services) => services.getBoundingClientRect().top);
    const menuHeight = await page
      .locator("#site-menu")
      .evaluate((menu) => menu.getBoundingClientRect().height);
    const place = await getPlace();

    await page.keyboard.press("Escape");
    await expect(aboutLink).toHaveCount(0);

    const distance = Math.abs((await getPlace()) - place);
    const isOnlyMenuGone = [0, menuHeight].some(
      (allowed) => Math.abs(distance - allowed) < 2
    );
    expect(isOnlyMenuGone).toBe(true);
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

    const servicesHeading = page.getByRole("heading", {
      name: "How I help as your fractional CTO",
    });
    await expect(servicesHeading).toBeVisible();
  });

  test("should open the newest post from the latest posts", async ({
    page,
  }) => {
    await page.goto("/");
    const newestPost = getLatestPosts(page)
      .getByRole("heading", { level: 3 })
      .first();
    const title = await newestPost.innerText();

    await newestPost.click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  });

  test("should give the covers of the latest posts one height when they are side by side", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/");

    const coverHeights = await getLatestCovers(page).evaluateAll((covers) =>
      covers.map((cover) => Math.round(cover.getBoundingClientRect().height))
    );

    expect(new Set(coverHeights).size).toBe(1);
  });

  test("should keep the titles of the latest posts inside their covers", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/");

    const spilledHeights = await getLatestCovers(page).evaluateAll((covers) =>
      covers.map((cover) => cover.scrollHeight - cover.clientHeight)
    );

    expect(spilledHeights).toEqual([0, 0, 0]);
  });

  test("should keep the latest posts apart when they are side by side", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/");

    const overlaps = await getLatestCovers(page).evaluateAll((covers) => {
      const boxes = covers.map((cover) => cover.getBoundingClientRect());
      return boxes
        .slice(1)
        .map(({ left }, index) =>
          Math.max(0, (boxes.at(index) as DOMRect).right - left)
        );
    });

    expect(overlaps).toEqual([0, 0]);
  });

  test("should not let a long word widen the latest posts when they are side by side", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/");

    expect(await getWidthAddedByLongWord(page)).toBe(0);
  });

  test("should not let a long word widen the latest posts on a small phone", async ({
    page,
  }) => {
    await page.setViewportSize(SMALL_PHONE);
    await page.goto("/");

    expect(await getWidthAddedByLongWord(page)).toBe(0);
  });

  test("should fill the first screen of a laptop with the hero", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const bottom = await getHero(page).evaluate(
      (hero) => hero.getBoundingClientRect().bottom
    );

    expect(Math.round(bottom)).toBe(900);
  });

  test("should show both buttons on the first screen of a phone", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    const hero = getHero(page);

    await expect(
      hero.getByRole("button", { name: "Reach out" })
    ).toBeInViewport({ ratio: 1 });
    await expect(hero.getByRole("link", { name: "How I help" })).toBeInViewport(
      { ratio: 1 }
    );
  });

  function getPlaceOfSvo(page: Page) {
    return getHero(page).evaluate((hero) => {
      const canvas = hero.querySelector("canvas") as HTMLElement;
      const slot = hero.querySelector(".night-sky-text + div") as HTMLElement;
      const buttons = hero.querySelector(".night-sky-text") as HTMLElement;
      const top =
        canvas.getBoundingClientRect().top +
        slot.getBoundingClientRect().top -
        hero.getBoundingClientRect().top;
      return {
        spaceAbove: top - buttons.getBoundingClientRect().bottom,
        spaceBelow:
          Math.min(hero.getBoundingClientRect().bottom, window.innerHeight) -
          (top + slot.offsetHeight),
      };
    });
  }

  test("should bring the whole of SVO into view when a phone is scrolled", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");

    await page.evaluate(() =>
      window.scrollTo({ top: 250, behavior: "instant" })
    );
    await waitForNextFrames(page);

    expect((await getPlaceOfSvo(page)).spaceBelow).toBeGreaterThanOrEqual(0);
  });

  test("should leave space between the buttons and SVO on a phone", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");

    expect((await getPlaceOfSvo(page)).spaceAbove).toBeGreaterThanOrEqual(40);
  });

  test("should put the buttons of the hero below each other when the text of a phone is twice as large", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    const hero = getHero(page);

    const reachOut = await hero
      .getByRole("button", { name: "Reach out" })
      .boundingBox();
    const howIHelp = await hero
      .getByRole("link", { name: "How I help" })
      .boundingBox();

    expect(howIHelp?.y).toBeGreaterThan(
      (reachOut?.y ?? 0) + (reachOut?.height ?? 0)
    );
  });

  test("should keep the sky of the hero moving", async ({ page }) => {
    await page.goto("/");

    await expect.poll(() => isSkyMoving(page)).toBe(true);
  });

  test("should rest the sky while it is out of view", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => isSkyMoving(page)).toBe(true);

    await getLatestPosts(page).scrollIntoViewIfNeeded();

    await expect.poll(() => isSkyMoving(page)).toBe(false);
  });

  test("should show a sky that does not move when reduced motion is requested", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(getHero(page)).toHaveAttribute("style", /--word-left/);

    expect(await isSkyMoving(page)).toBe(false);
  });

  test("should leave the sky without errors when a link opens another page", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", ({ message }) => errors.push(message));
    await page.goto("/");
    await expect.poll(() => isSkyMoving(page)).toBe(true);

    await getClosingSection(page).getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL("/about");
    await expect(getHero(page)).toHaveCount(0);
    await waitForNextFrames(page);

    expect(errors).toEqual([]);
  });

  test("should report nothing in the console while a visitor clicks through the site", async ({
    page,
  }) => {
    const reports: string[] = [];
    page.on("pageerror", ({ message }) => reports.push(message));
    page.on("console", (message) => {
      const isReport = ["error", "warning"].includes(message.type());
      const isBrowserNote = BROWSER_NOTES.some((note) =>
        message.text().includes(note)
      );
      if (isReport && !isBrowserNote) {
        reports.push(message.text());
      }
    });
    await page.route("https://cloud.umami.is/**", (route) =>
      route.fulfill({ contentType: "text/javascript", body: "" })
    );

    await page.goto("/");
    await page.locator("a[href^='/posts/']").first().click();
    await expect(page).toHaveURL(/\/posts\/.+/);
    await page.getByRole("link", { name: "Back to blog" }).first().click();
    await expect(page).toHaveURL("/blog");
    await page.getByRole("link", { name: "qual.is" }).first().click();
    await expect(page).toHaveURL("/");
    await getClosingSection(page).getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL("/about");
    await waitForNextFrames(page);

    expect(reports).toEqual([]);
  });

  test("should show a moving sky again when the visitor comes back", async ({
    page,
  }) => {
    await page.goto("/");
    await getClosingSection(page).getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL("/about");

    await page.goBack();
    await getHero(page).scrollIntoViewIfNeeded();

    await expect.poll(() => isSkyMoving(page)).toBe(true);
  });

  test("should light up the sky under the pointer", async ({ page }) => {
    await page.setViewportSize(LAPTOP);
    await page.goto("/");
    const pointer = { x: 1000, y: 200 };

    await expect(async () => {
      await page.mouse.move(pointer.x - 5, pointer.y);
      await page.mouse.move(pointer.x, pointer.y);
      await expect
        .poll(() => getSkyColor(page, pointer), { timeout: 1000 })
        .toBe("yellow");
    }).toPass({ timeout: 8000 });
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`should turn every kind of button yellow on hover in ${colorScheme} mode`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto("/");
      const buttons = [
        page.locator("[data-umami-event-location='Hero']"),
        page
          .getByRole("main")
          .getByRole("link", { name: "How I help", exact: true }),
        getClosingReachOut(page),
        getClosingSection(page).getByRole("link", { name: "About" }),
        page.getByRole("link", { name: "All posts" }),
      ];

      for (const button of buttons) {
        await button.hover();

        await expect
          .poll(() => getHoverColors(button))
          .toEqual({
            backgroundColor: "rgb(255, 204, 26)",
            borderTopColor: "rgb(255, 204, 26)",
            color: "rgb(29, 63, 196)",
          });
      }
    });
  }

  test.describe("with a mouse", () => {
    test.use({ hasTouch: false, isMobile: false });

    test("should draw no yellow line to SVO when the visitor scrolls", async ({
      page,
    }) => {
      await scrollToSvo(page);
      await page.waitForTimeout(1200);

      expect(await countYellowAboveSvo(page)).toBeLessThan(40);
    });
  });

  test.describe("on a touch screen", () => {
    test.use({ hasTouch: true });

    test("should draw a yellow line to SVO when the visitor scrolls", async ({
      page,
    }) => {
      await scrollToSvo(page);

      await expect.poll(() => countYellowAboveSvo(page)).toBeGreaterThan(200);
    });

    test("should let the yellow line to SVO fade when the visitor stops", async ({
      page,
    }) => {
      await scrollToSvo(page);
      await expect.poll(() => countYellowAboveSvo(page)).toBeGreaterThan(200);

      await expect.poll(() => countYellowAboveSvo(page)).toBeLessThan(40);
    });

    test("should light up the sky for two seconds where a finger taps", async ({
      page,
    }) => {
      await page.setViewportSize(LAPTOP);
      await page.goto("/");
      const finger = { x: 1000, y: 200 };
      await expect(async () => {
        await page.touchscreen.tap(finger.x, finger.y);
        await expect
          .poll(() => getSkyColor(page, finger), { timeout: 1000 })
          .toBe("yellow");
      }).toPass({ timeout: 8000 });

      await page.waitForTimeout(1000);
      expect(await getSkyColor(page, finger)).toBe("yellow");

      await expect.poll(() => getSkyColor(page, finger)).toBe("sky");
    });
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

  test.describe("services picker", () => {
    const PROBLEM_WITH_TWO_SERVICES = problems.find(
      ({ alsoHelps }) => alsoHelps
    )?.text as string;
    const {
      id: SERVICE,
      problems: serviceProblems,
      description: serviceAnswer,
    } = challenges.find(
      ({ id }) => id === "technical-debt"
    ) as (typeof challenges)[number];
    const PROBLEM = serviceProblems[0]?.text as string;

    for (const [name, size, side, edge] of [
      ["below its problems on a phone", PHONE, "top", "bottom"],
      ["beside its problems on a laptop", LAPTOP, "left", "right"],
    ] as const) {
      test(`should show each service ${name}`, async ({ page }) => {
        await page.setViewportSize(size);
        await page.goto("/");

        const gaps = await page.locator("#services li").evaluateAll(
          (rows, [start, end]) =>
            rows.flatMap((row) => {
              const group = row.querySelector("[role='group']");
              const title = row.querySelector("h3");
              return group && title
                ? [
                    title.getBoundingClientRect()[start] -
                      group.getBoundingClientRect()[end],
                  ]
                : [];
            }),
          [side, edge] as const
        );

        expect(gaps.filter((gap) => gap > 0)).toHaveLength(challenges.length);
      });
    }

    test("should show the path and the answer of a problem reached by keyboard", async ({
      page,
      browserName,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(LAPTOP);
      await page.goto("/");
      const answer = page.getByText(serviceAnswer);
      await expect(answer).toHaveCSS("opacity", "0");
      await getProblem(page, PROBLEM).focus();
      await page.keyboard.press(getTabKey(browserName));

      await page.keyboard.press(`Shift+${getTabKey(browserName)}`);

      await expect(getServiceLines(page)).toHaveCount(1);
      await expect(answer).toHaveCSS("opacity", "1");
    });

    test("should not move the services when an answer shows on a laptop", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(LAPTOP);
      await page.goto("/");
      const list = page.locator("#services ul").first();
      const heightBefore = (await list.boundingBox())?.height;

      await getProblem(page, PROBLEM).hover();
      await expect(getServiceLines(page)).toHaveCount(1);

      expect((await list.boundingBox())?.height).toBe(heightBefore);
    });

    test("should show an example once when the problems come into view", async ({
      page,
    }) => {
      await page.setViewportSize(LAPTOP);
      await page.goto("/");
      const canHover = await page.evaluate(
        () => window.matchMedia("(hover: hover)").matches
      );
      test.skip(!canHover, "Touch screens show no example");

      await getProblem(page, problems[0]?.text as string).evaluate((problem) =>
        problem.scrollIntoView({ block: "center", behavior: "instant" })
      );

      await expect(getServiceLines(page)).not.toHaveCount(0);
      await expect(getServiceLines(page)).toHaveCount(0);
    });

    test("should show the answer above the bar after a tap low on a phone", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(PHONE);
      await page.goto("/");
      const problem = getProblem(page, PROBLEM);
      await expect(getServiceLines(page).locator("..")).toHaveCount(0);
      await expect(async () => {
        await scrollToWindowBottom(problem, 4);
        await tap(page, problem);
        await expect(problem).toHaveAttribute("aria-pressed", "true", {
          timeout: 500,
        });
      }).toPass({ timeout: 5000 });

      await expect
        .poll(async () => {
          const answerBox = await page.getByText(serviceAnswer).boundingBox();
          const barBox = await getPicksBar(page).boundingBox();
          return (
            (barBox?.y ?? 0) - (answerBox?.y ?? 0) - (answerBox?.height ?? 0)
          );
        })
        .toBeGreaterThan(0);
    });

    test("should give the text of a service more room than its problems on a laptop", async ({
      page,
    }) => {
      await page.setViewportSize(LAPTOP);
      await page.goto("/");

      const problemBox = await getProblem(page, PROBLEM).boundingBox();
      const textBox = await getCardText(page).boundingBox();

      expect(textBox?.width).toBeGreaterThan(problemBox?.width as number);
    });

    test("should let every problem be picked in a narrow window", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(NARROW_WINDOW);
      await page.goto("/");

      for (const { text } of problems) {
        await getProblem(page, text).click();
      }

      await expect(
        page.locator("#services button[aria-pressed='true']")
      ).toHaveCount(problems.length);
    });

    test("should open a card in a narrow window", async ({ page }) => {
      await page.setViewportSize(NARROW_WINDOW);
      await page.goto("/");

      await openCard(page, cardToRead?.title as string);

      await expect(getCardText(page)).toBeVisible();
    });

    test("should outline a card reached by keyboard on a phone", async ({
      page,
      browserName,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/");
      const [firstProblem] = problems;
      await getProblem(page, firstProblem?.text as string).focus();

      await page.keyboard.press(getTabKey(browserName));
      await page.keyboard.press(getTabKey(browserName));

      await expect(
        page.locator("#services li input:focus-visible + div")
      ).toHaveCSS("outline-style", "solid");
    });

    test("should remember the picks when the visitor comes back from the About page", async ({
      page,
    }) => {
      await page.goto("/");
      await getProblem(page, PROBLEM).click();
      await getClosingSection(page)
        .getByRole("link", { name: "About" })
        .click();
      await expect(page).toHaveURL(/\/about$/);

      await page.goBack();

      await expect(getProblem(page, PROBLEM)).toHaveAttribute(
        "aria-pressed",
        "true"
      );
    });

    test("should count the picks next to the closing button", async ({
      page,
    }) => {
      await page.goto("/");

      await getProblem(page, PROBLEM).click();

      await expect(
        getClosingSection(page).getByText("1 pick in your message")
      ).toBeVisible();
    });

    test("should put the picks in the email", async ({ page }) => {
      await page.goto("/");
      await getProblem(page, PROBLEM).click();

      await getPicksBar(page).getByRole("button").click();

      const email = page.getByRole("link", { name: "Email me directly" });
      const address = new URL((await email.getAttribute("href")) ?? "");
      expect(address.searchParams.get("body")).toContain(`- ${PROBLEM}`);
    });

    test("should not leave a problem tapped at the bottom of a phone behind the bar", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/");
      const problem = getProblem(page, PROBLEM);
      await expect(async () => {
        await scrollToWindowBottom(problem, 4);
        await tap(page, problem);
        await expect(problem).toHaveAttribute("aria-pressed", "true", {
          timeout: 500,
        });
      }).toPass({ timeout: 5000 });

      await expect
        .poll(async () => {
          const problemBox = await problem.boundingBox();
          const barBox = await getPicksBar(page).boundingBox();
          return (
            (barBox?.y ?? 0) - (problemBox?.y ?? 0) - (problemBox?.height ?? 0)
          );
        })
        .toBeGreaterThan(0);
    });

    test("should not hide a control reached by keyboard behind the bar", async ({
      page,
      browserName,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(PHONE);
      await page.goto("/");
      const controls = getControls(page);
      await controls.first().click();
      const bar = getPicksBar(page);
      await expect(bar).toBeVisible();

      for (const control of (await controls.all()).slice(1)) {
        await page.keyboard.press(getTabKey(browserName));
        await expect(control).toBeFocused();
        await expect
          .poll(async () => {
            const controlCentre = await getCentre(control);
            const barTop = (await bar.boundingBox())?.y ?? 0;
            return barTop - controlCentre.y;
          })
          .toBeGreaterThan(0);
      }
    });

    test("should not hide a control reached backwards by keyboard behind the header", async ({
      page,
      browserName,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(LAPTOP);
      await page.goto("/");
      const controls = getControls(page);
      await controls.last().focus();

      for (const control of (await controls.all()).slice(0, -1).reverse()) {
        await page.keyboard.press(`Shift+${getTabKey(browserName)}`);
        await expect(control).toBeFocused();
        await expect
          .poll(async () => {
            const headerBox = await page.locator("nav").first().boundingBox();
            const headerBottom = (headerBox?.y ?? 0) + (headerBox?.height ?? 0);
            return (await getCentre(control)).y - headerBottom;
          })
          .toBeGreaterThan(0);
      }
    });

    test("should show the bar in the window after a pick on a phone", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/");

      await getProblem(page, PROBLEM).click();

      await expect(getPicksBar(page)).toBeInViewport({ ratio: 1 });
    });

    test("should not move the page when the bar appears on a small phone", async ({
      page,
    }) => {
      await page.setViewportSize(SMALL_PHONE);
      await page.goto("/");
      const place = page.locator(".picks-bar");
      const heightBefore = (await place.boundingBox())?.height;

      await getProblem(page, PROBLEM).click();
      await expect(getPicksBar(page)).toBeVisible();

      expect((await place.boundingBox())?.height).toBe(heightBefore);
    });

    test("should keep the bar while the closing button only peeks into the window", async ({
      page,
    }) => {
      await page.setViewportSize(LAPTOP);
      await page.goto("/");
      await getProblem(page, problems.at(-1)?.text as string).click();

      await scrollToWindowBottom(getClosingReachOut(page), -50);

      await expect(getPicksBar(page)).toBeVisible();
    });

    for (const viewport of [
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
    ]) {
      test(`should keep the bar off the problems and the services in a window ${viewport.width} wide`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize(viewport);
        await page.goto("/");
        await getProblem(page, PROBLEM).click();
        const bar = await getPicksBar(page).boundingBox();
        const sides = await page
          .locator("#services li")
          .evaluateAll((rows) =>
            rows.map((row) => [
              row.querySelector("button")?.getBoundingClientRect().right ?? 0,
              row.querySelector("h3")?.getBoundingClientRect().left ?? 0,
            ])
          );

        const left = bar?.x ?? 0;
        const right = left + (bar?.width ?? 0);
        expect(
          sides.every(
            ([problemEnd = 0, serviceStart = 0]) =>
              problemEnd <= left && right <= serviceStart
          )
        ).toBe(true);
      });
    }

    test("should hide the bar when the closing button is in view", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/");
      await getProblem(page, PROBLEM).click();
      await expect(getPicksBar(page)).toBeVisible();

      await getClosingReachOut(page).scrollIntoViewIfNeeded();

      await expect(getPicksBar(page)).toBeHidden();
    });

    test("should keep the keyboard on the bar when the closing button comes into view", async ({
      page,
      browserName,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(LAPTOP);
      await page.goto("/");
      await getProblem(page, problems.at(-1)?.text as string).click();
      const reachOut = getPicksBar(page).getByRole("button");
      await reachOut.scrollIntoViewIfNeeded();

      await page.keyboard.press(getTabKey(browserName));
      await getClosingReachOut(page).scrollIntoViewIfNeeded();
      await expect(getClosingReachOut(page)).toBeInViewport();
      await page.waitForTimeout(200);

      await expect(reachOut).toBeFocused();
    });

    test("should stay in place when the contact dialog is closed", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(PHONE);
      await page.goto("/");
      await getProblem(page, PROBLEM).click();
      await getPicksBar(page).getByRole("button").click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      const position = await getScrollPosition(page);

      await dialog.getByText("Close").click();
      await expect(dialog).toBeHidden();

      expect(await getScrollPosition(page)).toBe(position);
    });

    test("should stay in place when a card low on a phone is opened", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(PHONE);
      await page.goto("/");
      const readMore = getReadMore(page, cardToRead?.title as string);
      await scrollToWindowBottom(readMore, 10);
      const position = await getScrollPosition(page);

      await tap(page, readMore);
      await expect(getCardText(page)).toBeVisible();

      expect(await getScrollPosition(page)).toBe(position);
    });

    test("should leave a card open when the text below it is tapped", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/");
      const title = cardToRead?.title as string;
      await openCard(page, title);
      const text = getCardText(page);
      await expect(text).toBeVisible();

      const { x } = await getCentre(getReadMore(page, title));
      const { y } = await getCentre(text);
      await page.mouse.click(x, y);

      await expect(text).toBeVisible();
    });

    test("should keep the text of every card on the page on a wide screen", async ({
      page,
    }) => {
      await page.setViewportSize(LAPTOP);
      await page.goto("/");

      await expect(getCardText(page)).toBeVisible();
    });

    test("should offer nothing to open on a wide screen", async ({ page }) => {
      await page.setViewportSize(LAPTOP);
      await page.goto("/");

      await expect(page.locator("#services li input:visible")).toHaveCount(0);
    });

    test("should print the text of every card", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/");

      await page.emulateMedia({ media: "print" });

      await expect(getCardText(page)).toBeVisible();
    });

    test("should leave the bar and the lines out of a print", async ({
      page,
    }) => {
      await page.goto("/");
      await getProblem(page, PROBLEM).click();
      await expect(getServiceLines(page)).toHaveCount(1);

      await page.emulateMedia({ media: "print" });

      await expect(getPicksBar(page)).toBeHidden();
      await expect(
        page.locator("#services svg:has(path[pathLength='1'])")
      ).toBeHidden();
    });

    test("should open the text of a card on a phone even when scripts do not load", async ({
      page,
    }) => {
      await page.route(/\/_next\/.*\.js/, (route) => route.abort());
      await page.setViewportSize(PHONE);
      await page.goto("/");
      await expect(getCardText(page)).toBeHidden();

      await openCard(page, cardToRead?.title as string);

      await expect(getCardText(page)).toBeVisible();
    });

    test("should not move anything on a pick when reduced motion is requested", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");

      await getProblem(page, PROBLEM).click();
      await expect(getServiceLines(page)).toHaveCount(1);

      expect(
        await page
          .locator("#services")
          .evaluate(
            (services) => services.getAnimations({ subtree: true }).length
          )
      ).toBe(0);
    });

    test.describe("with a mouse", () => {
      test.use({ hasTouch: false, isMobile: false });

      test("should draw a line to each service that helps", async ({
        page,
      }) => {
        await page.goto("/");

        await getProblem(page, PROBLEM_WITH_TWO_SERVICES).click();

        await expect(getServiceLines(page)).toHaveCount(2);
      });

      test("should keep the line attached when the window changes size", async ({
        page,
      }) => {
        await page.setViewportSize(LAPTOP);
        await page.goto("/");
        await getProblem(page, PROBLEM).click();
        await page.mouse.move(0, 0);
        await expect(getServiceLines(page)).toHaveCount(1);

        await page.setViewportSize(PHONE);

        await expect
          .poll(() => getDistancesFromLineEnds(page, [PROBLEM, SERVICE]))
          .toEqual([0, 0]);
      });

      test("should keep the line attached when a card above it is opened", async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize(PHONE);
        await page.goto("/");
        await getProblem(page, PROBLEM).click();
        await expect(getServiceLines(page)).toHaveCount(1);

        await openCard(page, cardAbove?.title as string);
        await page.mouse.move(0, 0);

        await expect(
          page.getByText(cardAbove?.description as string)
        ).toBeVisible();
        await expect
          .poll(() => getDistancesFromLineEnds(page, [PROBLEM, SERVICE]))
          .toEqual([0, 0]);
      });

      test("should show the path and the answer only while the mouse is on a problem", async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize(LAPTOP);
        await page.goto("/");
        const answer = page.getByText(serviceAnswer);
        await expect(answer).toHaveCSS("opacity", "0");

        await getProblem(page, PROBLEM).hover();
        await expect(getServiceLines(page)).toHaveCount(1);
        await expect(answer).toHaveCSS("opacity", "1");

        await page.getByRole("heading", { name: "sounds familiar" }).hover();
        await expect(getServiceLines(page)).toHaveCount(0);
        await expect(answer).toHaveCSS("opacity", "0");
      });
    });

    test.describe("on a touch screen", () => {
      test.use({ hasTouch: true });

      test("should highlight the problem in the middle of a phone while the visitor scrolls", async ({
        page,
      }) => {
        await page.setViewportSize(PHONE);
        await page.goto("/");
        const problem = getProblem(page, PROBLEM);

        await problem.evaluate((button) =>
          window.scrollBy({
            top:
              button.getBoundingClientRect().top - window.innerHeight / 2 + 10,
            behavior: "instant",
          })
        );

        await expect(problem).toHaveCSS(
          "background-color",
          "rgb(255, 204, 26)"
        );
        await expect(problem).toHaveAttribute("aria-pressed", "false");
      });
    });

    test("should fit a small phone without scrolling sideways", async ({
      page,
    }) => {
      await page.setViewportSize(SMALL_PHONE);
      await page.goto("/");
      await getProblem(page, PROBLEM).click();
      await expect(getPicksBar(page)).toBeVisible();

      expect(
        await page
          .locator("#services")
          .evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth)
      ).toBe(0);
    });

    test("should keep a long word inside its problem", async ({ page }) => {
      await page.setViewportSize(SMALL_PHONE);
      await page.goto("/");

      const overflow = await getProblem(page, PROBLEM).evaluate((button) => {
        const words = button.firstChild as ChildNode;
        words.textContent = "Geschwindigkeitsbegrenzungsverordnung";
        const range = document.createRange();
        range.selectNodeContents(words);
        return (
          range.getBoundingClientRect().right -
          button.getBoundingClientRect().right
        );
      });

      expect(overflow).toBeLessThan(0);
    });
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("should show the services in full and hide the problems to pick", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 664 });
      await page.goto("/");

      await expect(getCardText(page)).toBeVisible();
      await expect(page.locator("#services button[aria-pressed]")).toHaveCount(
        problems.length
      );
      await expect(
        page.locator("#services button[aria-pressed]").first()
      ).toBeHidden();
    });

    test("should not ask the visitor to pick or open anything", async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto("/");

      await expect(page.getByText("What sounds familiar?")).toBeHidden();
      await expect(page.locator("#services li input:visible")).toHaveCount(0);
    });
  });
});
