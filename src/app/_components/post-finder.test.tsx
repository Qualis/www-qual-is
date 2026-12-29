import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { PostSummary } from "@/interfaces/post";
import { PostFinder } from "./post-finder";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams() }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => navigation.params,
}));

vi.mock("next/link", () => ({
  default: (props: React.ComponentProps<"a">) => <a {...props} />,
}));

const TOPICS = ["engineer", "lead", "manage", "misc"];

function createPost(slug: string, details: Partial<PostSummary> = {}) {
  return {
    slug,
    title: slug,
    date: "2026-12-01",
    topic: "engineer",
    excerpt: "Summary",
    minutes: 5,
    cover: [],
    ...details,
  };
}

const POSTS: PostSummary[] = [
  createPost("Code", { topic: "engineer", date: "2026-12-04", minutes: 9 }),
  createPost("Influence", { topic: "lead", date: "2026-12-03", minutes: 3 }),
  createPost("Decisions", { topic: "lead", date: "2022-12-02" }),
  createPost("Meetings", { topic: "manage", date: "2022-12-01" }),
];

const MANY_POSTS = Array.from({ length: 27 }, (_, index) =>
  createPost(`Post ${index + 1}`, {
    date: `2026-11-${String(28 - index).padStart(2, "0")}`,
  })
);

function renderFinder(posts = POSTS, Finder = PostFinder) {
  return render(
    <Finder topics={TOPICS} posts={posts} builtOn="2026-12-29">
      <h1>Musings</h1>
    </Finder>
  );
}

async function renderFinderWithBlockedStorage() {
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new DOMException("The operation is insecure.", "SecurityError");
  });
  vi.resetModules();
  const { PostFinder: FirstVisitFinder } = await import("./post-finder");
  return renderFinder(POSTS, FirstVisitFinder);
}

function openAddress(address: string) {
  window.history.replaceState(null, "", address);
  navigation.params = new URLSearchParams(window.location.search);
}

function getHeading() {
  return screen.getByRole("heading", { level: 2, name: /posts?$/ });
}

function getCards() {
  return screen
    .getAllByRole("listitem")
    .filter(({ className }) => !/(^| )hidden/.test(className));
}

function getTitles() {
  return screen
    .queryAllByRole("heading", { level: 3 })
    .map(({ textContent }) => textContent);
}

function choose(name: RegExp) {
  fireEvent.click(screen.getByRole("radio", { name }));
}

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function typeSearch(value: string) {
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } });
}

function placeHeadingAt(top: number) {
  vi.spyOn(getHeading(), "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, top, 100, 30)
  );
  return vi.spyOn(getHeading(), "scrollIntoView").mockReturnValue(undefined);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-29T12:00:00") });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    }
  );
  openAddress("/blog");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("PostFinder", () => {
  it("should show every post, newest first, when it opens", () => {
    renderFinder();

    expect(getTitles()).toEqual(["Code", "Influence", "Decisions", "Meetings"]);
  });

  it("should count ages from the day of the visit rather than of the build", () => {
    render(
      <PostFinder topics={TOPICS} posts={POSTS} builtOn="2023-01-01">
        <h1>Musings</h1>
      </PostFinder>
    );

    choose(/^Past 3 months/);

    expect(getTitles()).toEqual(["Code", "Influence"]);
  });

  it("should count ages from the day of the build when prepared on the server", () => {
    const html = renderToString(
      <PostFinder topics={TOPICS} posts={POSTS} builtOn="2030-01-01">
        <h1>Musings</h1>
      </PostFinder>
    );

    expect(html).toMatch(/value="year"[^>]*disabled|disabled[^>]*value="year"/);
  });

  describe("filters", () => {
    it("should show only the posts of the chosen topic", () => {
      renderFinder();

      choose(/^lead/i);

      expect(getTitles()).toEqual(["Influence", "Decisions"]);
    });

    it("should show only the posts that match both topic and age", () => {
      renderFinder();

      choose(/^lead/i);
      choose(/^Over a year ago/);

      expect(getTitles()).toEqual(["Decisions"]);
    });

    it("should explain what a topic covers", () => {
      renderFinder();

      expect(
        screen.getByRole("radio", { name: /influence and decisions/i })
      ).toHaveAttribute("value", "lead");
    });

    it("should count the posts each choice would show", () => {
      renderFinder();

      choose(/^Past year/);

      expect(
        screen.getByRole("radio", { name: /^lead/i })
      ).toHaveAccessibleName(/1 post$/);
    });

    it("should not offer a choice that would show nothing", () => {
      renderFinder();

      choose(/^Past year/);

      expect(screen.getByRole("radio", { name: /^manage/i })).toBeDisabled();
    });

    it("should keep the chosen option available when it shows nothing", () => {
      renderFinder();
      choose(/^lead/i);

      typeSearch("nothing");

      expect(screen.getByRole("radio", { name: /^lead/i })).toBeEnabled();
    });
  });

  it("should show the posts that mention what is typed", () => {
    renderFinder();

    typeSearch("meet");

    expect(getTitles()).toEqual(["Meetings"]);
  });

  it("should say how many posts were found", () => {
    renderFinder();

    choose(/^manage/i);

    expect(getHeading()).toHaveTextContent("1 post");
  });

  describe("active filters", () => {
    it("should show none when nothing is chosen", () => {
      renderFinder();

      expect(
        screen.queryByRole("button", { name: /^Remove/ })
      ).not.toBeInTheDocument();
    });

    it.each([
      ["topic", /^Remove lead/i],
      ["age", /^Remove Past year/],
      ["search", /^Remove “i”/],
    ])("should drop only the %s when it is removed", (_, name) => {
      openAddress("/blog?topic=lead&age=year&search=i");
      renderFinder();

      click(name);

      expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
      expect(screen.getAllByRole("button", { name: /^Remove/ })).toHaveLength(
        2
      );
    });

    it("should drop all of them at once", () => {
      openAddress("/blog?topic=lead&age=year");
      renderFinder();

      click("Clear all");

      expect(getTitles()).toHaveLength(4);
    });

    it("should not offer to clear all when there is only one", () => {
      openAddress("/blog?topic=lead");
      renderFinder();

      expect(
        screen.queryByRole("button", { name: "Clear all" })
      ).not.toBeInTheDocument();
    });

    it("should move the focus to the count when one is removed", () => {
      openAddress("/blog?topic=lead");
      renderFinder();

      click(/^Remove lead/i);

      expect(getHeading()).toHaveFocus();
    });

    it("should offer a way back when nothing matches", () => {
      renderFinder();
      typeSearch("nothing");

      click("Clear all filters");

      expect(getTitles()).toHaveLength(4);
    });
  });

  describe("long lists", () => {
    it("should show twelve posts at first", () => {
      renderFinder(MANY_POSTS);

      expect(getCards()).toHaveLength(12);
    });

    it("should still link to the posts that are not shown yet", () => {
      const { container } = renderFinder(MANY_POSTS);

      expect(container.querySelectorAll("a[href^='/posts/']")).toHaveLength(27);
    });

    it("should show twelve more when asked", () => {
      renderFinder(MANY_POSTS);

      click("Show 12 more");

      expect(getCards()).toHaveLength(24);
    });

    it("should say how many are left when there are fewer than twelve", () => {
      renderFinder(MANY_POSTS);

      click("Show 12 more");

      expect(
        screen.getByRole("button", { name: "Show 3 more" })
      ).toBeInTheDocument();
    });

    it("should not offer more when every post is shown", () => {
      renderFinder();

      expect(
        screen.queryByRole("button", { name: /more$/ })
      ).not.toBeInTheDocument();
    });

    it("should move the focus to the first new post", () => {
      renderFinder(MANY_POSTS);

      click("Show 12 more");

      expect(screen.getByRole("link", { name: "Post 13" })).toHaveFocus();
    });

    it("should go back to twelve posts when a filter changes", () => {
      openAddress("/blog?limit=24");
      renderFinder(MANY_POSTS);

      choose(/^engineer/i);

      expect(getCards()).toHaveLength(12);
    });
  });

  describe("address", () => {
    it("should remember what was chosen", () => {
      renderFinder();

      choose(/^lead/i);

      expect(window.location.search).toBe("?topic=lead");
    });

    it("should open with what the address asks for", () => {
      openAddress("/blog?topic=manage");

      renderFinder();

      expect(getTitles()).toEqual(["Meetings"]);
    });

    it("should show every post again when the menu link resets the address", () => {
      openAddress("/blog?topic=manage");
      const { rerender } = renderFinder();

      openAddress("/blog");
      rerender(
        <PostFinder topics={TOPICS} posts={POSTS} builtOn="2026-12-29">
          <h1>Musings</h1>
        </PostFinder>
      );

      expect(getTitles()).toHaveLength(4);
    });

    describe("while typing fast", () => {
      beforeEach(() => {
        vi.useFakeTimers({ now: new Date("2026-12-29T12:00:00") });
      });

      it("should write the address once a second at most", () => {
        renderFinder();
        const write = vi.spyOn(window.history, "replaceState");

        Array.from({ length: 45 }, (_, count) => "a".repeat(count + 1)).forEach(
          (text) => {
            typeSearch(text);
            vi.advanceTimersByTime(100);
          }
        );

        expect(write).toHaveBeenCalledTimes(5);
      });

      it("should write the whole search after a pause", () => {
        renderFinder();
        ["m", "me", "mee", "meet"].forEach(typeSearch);

        vi.runAllTimers();

        expect(window.location.search).toBe("?search=meet");
      });

      it("should write the whole search when the search box is left", () => {
        renderFinder();
        ["m", "me", "mee", "meet"].forEach(typeSearch);

        fireEvent.blur(screen.getByRole("searchbox"));

        expect(window.location.search).toBe("?search=meet");
      });

      it("should write a chosen filter at once", () => {
        renderFinder();
        ["m", "me"].forEach(typeSearch);

        choose(/^manage/i);

        expect(window.location.search).toBe("?search=me&topic=manage");
      });

      it("should leave the address of the next page alone", () => {
        const { unmount } = renderFinder();
        ["m", "me"].forEach(typeSearch);
        unmount();
        openAddress("/about");

        vi.runAllTimers();

        expect(window.location.search).toBe("");
      });

      it("should keep the letters typed while the address catches up", () => {
        const { rerender } = renderFinder();
        ["m", "me"].forEach(typeSearch);

        navigation.params = new URLSearchParams(window.location.search);
        rerender(
          <PostFinder topics={TOPICS} posts={POSTS} builtOn="2026-12-29">
            <h1>Musings</h1>
          </PostFinder>
        );

        expect(screen.getByRole("searchbox")).toHaveValue("me");
      });
    });
  });

  describe("scrolling", () => {
    it("should return to the first posts when a filter changes further down", () => {
      renderFinder();
      const scroll = placeHeadingAt(-900);

      choose(/^lead/i);

      expect(scroll).toHaveBeenCalled();
    });

    it("should return to the first posts when searching further down", () => {
      renderFinder();
      const scroll = placeHeadingAt(-900);

      typeSearch("meet");

      expect(scroll).toHaveBeenCalled();
    });

    it("should stay in place when the first posts are in view", () => {
      renderFinder();
      const scroll = placeHeadingAt(400);

      choose(/^lead/i);

      expect(scroll).not.toHaveBeenCalled();
    });
  });

  it("should show the introduction of the page above the posts", () => {
    renderFinder();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Musings"
    );
  });

  describe("hiding the panel", () => {
    function hidePanel() {
      click("Hide filters");
    }

    function getPanel() {
      return within(screen.getByRole("search"));
    }

    it("should offer to show the filters again once they are hidden", () => {
      renderFinder();

      hidePanel();

      expect(
        screen.getByRole("button", { name: "Show Filters" })
      ).toBeInTheDocument();
    });

    it("should show the filters again when asked", () => {
      renderFinder();
      hidePanel();

      click("Show Filters");

      expect(
        screen.getByRole("button", { name: "Hide filters" })
      ).toBeInTheDocument();
    });

    it("should say how many filters are on while they are hidden", () => {
      renderFinder();
      choose(/^lead/i);

      hidePanel();

      expect(
        getPanel().getByRole("button", { name: "Show Filters (1)" })
      ).toBeInTheDocument();
    });

    it("should stay hidden on the next visit", () => {
      const { unmount } = renderFinder();
      hidePanel();
      unmount();

      renderFinder();

      expect(
        screen.getByRole("button", { name: "Show Filters" })
      ).toBeInTheDocument();
    });

    it("should show the filters when the visitor blocks site storage", async () => {
      await renderFinderWithBlockedStorage();

      expect(
        screen.getByRole("button", { name: "Hide filters" })
      ).toBeInTheDocument();
    });

    it("should hide the filters when the visitor blocks site storage", async () => {
      await renderFinderWithBlockedStorage();

      hidePanel();

      expect(
        screen.getByRole("button", { name: "Show Filters" })
      ).toBeInTheDocument();
    });

    it("should start with the filters shown when prepared on the server", () => {
      renderFinder();
      hidePanel();

      const html = renderToString(
        <PostFinder topics={TOPICS} posts={POSTS} builtOn="2026-12-29">
          <h1>Musings</h1>
        </PostFinder>
      );

      expect(html).toContain("Hide<");
    });

    it("should keep the first post in view where it was", () => {
      renderFinder();
      const scrollBy = vi.spyOn(window, "scrollBy").mockReturnValue(undefined);
      const [above, inView] = getCards();
      vi.spyOn(above as Element, "getBoundingClientRect").mockReturnValue(
        new DOMRect(0, -200, 100, 100)
      );
      vi.spyOn(inView as Element, "getBoundingClientRect")
        .mockReturnValueOnce(new DOMRect(0, 300, 100, 100))
        .mockReturnValueOnce(new DOMRect(0, 300, 100, 100))
        .mockReturnValueOnce(new DOMRect(0, 120, 100, 100));

      hidePanel();

      expect(scrollBy).toHaveBeenCalledWith({ top: -180, behavior: "instant" });
    });

    it("should stay in place when no post matches", () => {
      renderFinder();
      const scrollBy = vi.spyOn(window, "scrollBy").mockReturnValue(undefined);
      typeSearch("nothing");

      hidePanel();

      expect(scrollBy).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    });
  });

  describe("folded panel", () => {
    it("should open when it is pressed", () => {
      renderFinder();

      click("Filters");

      expect(screen.getByRole("button", { name: "Filters" })).toHaveAttribute(
        "aria-expanded",
        "true"
      );
    });

    it("should count the filters that are on", () => {
      renderFinder();

      choose(/^lead/i);
      choose(/^Past year/);

      expect(
        screen.getByRole("button", { name: "Filters (2)" })
      ).toBeInTheDocument();
    });

    it("should close and go to the posts when done", () => {
      renderFinder();
      const scroll = placeHeadingAt(900);
      click("Filters");

      click("Show 4 posts");

      expect(screen.getByRole("button", { name: "Filters" })).toHaveAttribute(
        "aria-expanded",
        "false"
      );
      expect(scroll).toHaveBeenCalled();
    });

    it("should speak of one post when there is one", () => {
      renderFinder();

      choose(/^manage/i);

      expect(
        screen.getByRole("button", { name: "Show 1 post" })
      ).toBeInTheDocument();
    });
  });

  describe("when the browser can animate the change", () => {
    const startViewTransition = vi.fn();

    function preferReducedMotion(isPreferred: boolean) {
      vi.spyOn(window, "matchMedia").mockImplementation(
        (query) =>
          ({
            matches: isPreferred && query.includes("reduce"),
          }) as MediaQueryList
      );
    }

    function finishTransitions() {
      act(() => startViewTransition.mock.calls.forEach(([update]) => update()));
    }

    beforeEach(() => {
      startViewTransition.mockReset();
      startViewTransition.mockReturnValue({ ready: Promise.resolve() });
      Object.assign(document, { startViewTransition });
      preferReducedMotion(false);
    });

    afterEach(() => {
      Reflect.deleteProperty(document, "startViewTransition");
    });

    it("should leave the posts in place until the browser is ready", () => {
      renderFinder();

      choose(/^lead/i);

      expect(getTitles()).toHaveLength(4);
    });

    it("should have changed the posts by the time the animation starts", () => {
      renderFinder();
      choose(/^lead/i);

      act(() => {
        startViewTransition.mock.calls.forEach(([update]) => update());
        expect(getTitles()).toHaveLength(2);
      });
    });

    it("should mark the choice before the posts start to move", () => {
      renderFinder();

      choose(/^lead/i);

      expect(screen.getByRole("radio", { name: /^lead/i })).toBeChecked();
    });

    it("should keep both choices when two are made in quick succession", () => {
      renderFinder();

      choose(/^lead/i);
      choose(/^Over a year ago/);
      finishTransitions();

      expect(getTitles()).toEqual(["Decisions"]);
    });

    it("should not report an error when another choice interrupts the animation", async () => {
      const ready = Promise.reject(new Error("Skipped"));
      const handleRejection = vi.spyOn(ready, "catch");
      startViewTransition.mockReturnValue({ ready });
      renderFinder();

      choose(/^lead/i);

      await expect(
        handleRejection.mock.results[0]?.value
      ).resolves.toBeUndefined();
    });

    it("should change the posts at once when the visitor prefers reduced motion", () => {
      preferReducedMotion(true);
      renderFinder();

      choose(/^lead/i);

      expect(startViewTransition).not.toHaveBeenCalled();
      expect(getTitles()).toHaveLength(2);
    });

    it("should change the posts at once while typing", () => {
      renderFinder();

      typeSearch("meet");

      expect(startViewTransition).not.toHaveBeenCalled();
      expect(getTitles()).toEqual(["Meetings"]);
    });
  });
});
