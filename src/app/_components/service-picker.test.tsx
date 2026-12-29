import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { glideTo } from "@/lib/glide";
import { challenges, type Challenge, type ChallengeId } from "./challenges";
import { ServicePicker } from "./service-picker";

vi.mock("@/lib/glide", () => ({ glideTo: vi.fn() }));

function getChallenge(id: ChallengeId) {
  return challenges.find((challenge) => challenge.id === id) as Challenge;
}

const [slowFeatures] = getChallenge("growth-bottleneck").problems;
const [slowChanges, manyBugs] = getChallenge("technical-debt").problems;
const [carefulReleases] = getChallenge("deployments").problems;

const DELIVERY = getChallenge("growth-bottleneck").title;
const DEPLOYMENTS = getChallenge("deployments").title;
const DEBT = getChallenge("technical-debt").title;

const SLOW_FEATURES = slowFeatures?.text as string;
const SLOW_CHANGES = slowChanges?.text as string;
const MANY_BUGS = manyBugs?.text as string;
const CAREFUL_RELEASES = carefulReleases?.text as string;

class ControllableIntersectionObserver {
  static latest: ControllableIntersectionObserver | undefined;

  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(
    readonly notify: (entries: readonly { isIntersecting: boolean }[]) => void
  ) {
    ControllableIntersectionObserver.latest = this;
  }
}

class ControllableResizeObserver {
  static latest: ControllableResizeObserver;

  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(readonly notify: () => void) {
    ControllableResizeObserver.latest = this;
  }
}

const onReachOut = vi.fn();
let canHoverAndMove = false;
let isTouchScreen = false;

function PickerOnPage({
  isReachOutInView = false,
  firstPicks = [] as readonly string[],
}) {
  const [picks, setPicks] = React.useState(firstPicks);

  function togglePick(problem: string) {
    setPicks(
      picks.includes(problem)
        ? picks.filter((pick) => pick !== problem)
        : [...picks, problem]
    );
  }

  return (
    <ServicePicker
      picks={picks}
      onToggle={togglePick}
      onReachOut={onReachOut}
      isReachOutInView={isReachOutInView}
    />
  );
}

function getProblem(name: string) {
  return screen.getByRole("button", { name });
}

function pick(...names: string[]) {
  names.forEach((name) => fireEvent.click(getProblem(name)));
}

function getAnswer(id: ChallengeId) {
  return screen.getByText(getChallenge(id).description);
}

function getTitleRow(id: ChallengeId) {
  return screen.getByRole("heading", { name: getChallenge(id).title })
    .parentElement;
}

function getIcon(id: ChallengeId) {
  return document.querySelector(`[data-dot='${id}']`)?.parentElement;
}

function hover(element: HTMLElement, pointerType = "mouse") {
  fireEvent.pointerEnter(element, { pointerType });
}

function focusByKeyboard(element: HTMLElement, isByKeyboard = true) {
  vi.spyOn(element, "matches").mockReturnValueOnce(isByKeyboard);
  fireEvent.focus(element);
}

function reportRowInView(isIntersecting: boolean) {
  act(() =>
    ControllableIntersectionObserver.latest?.notify([{ isIntersecting }])
  );
}

function getRow(title: string) {
  return screen
    .getByRole("heading", { name: title })
    .closest("li") as HTMLElement;
}

function placeDots(positions: Record<string, { left: number; top: number }>) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      const { left, top } = positions[this.dataset.dot ?? "picker"] ?? {
        left: 0,
        top: 0,
      };
      return new DOMRect(left, top, 10, 10);
    }
  );
}

function placeProblems(tops: Record<string, number>, listBottom = 2000) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      return this.tagName === "UL"
        ? new DOMRect(0, 0, 300, listBottom)
        : new DOMRect(0, tops[this.textContent ?? ""] ?? 5000, 300, 48);
    }
  );
}

function scrollTo(tops: Record<string, number>, listBottom?: number) {
  placeProblems(tops, listBottom);
  fireEvent.scroll(window);
}

function finishLayout() {
  act(() => ControllableResizeObserver.latest.notify());
}

function getLines(container: HTMLElement) {
  return Array.from(container.querySelectorAll("path[pathLength='1']"));
}

beforeEach(() => {
  canHoverAndMove = false;
  isTouchScreen = false;
  ControllableIntersectionObserver.latest = undefined;
  vi.stubGlobal("ResizeObserver", ControllableResizeObserver);
  vi.stubGlobal("IntersectionObserver", ControllableIntersectionObserver);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("coarse")
      ? isTouchScreen
      : query.includes("hover") && canHoverAndMove,
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  onReachOut.mockReset();
  vi.mocked(glideTo).mockReset();
});

describe("ServicePicker", () => {
  it("should ask what sounds familiar", () => {
    render(<PickerOnPage />);

    expect(
      screen.getByRole("heading", { name: "What sounds familiar?" })
    ).toBeInTheDocument();
  });

  it.each(challenges)(
    "should offer the problems of '$title' beside its card",
    ({ title, problems }) => {
      render(<PickerOnPage />);

      const group = within(getRow(title)).getByRole("group", { name: title });

      expect(
        within(group)
          .getAllByRole("button")
          .map(({ textContent }) => textContent)
      ).toEqual(problems.map(({ text }) => text));
    }
  );

  it.each(challenges)(
    "should keep the full text of '$title' on the page",
    ({ title, description }) => {
      render(<PickerOnPage />);

      expect(within(getRow(title)).getByText(description)).toBeInTheDocument();
    }
  );

  it("should start with nothing picked", () => {
    render(<PickerOnPage />);

    expect(screen.queryAllByRole("button", { pressed: true })).toEqual([]);
  });

  it("should show a problem as picked when it is clicked", () => {
    render(<PickerOnPage />);

    pick(SLOW_CHANGES);

    expect(getProblem(SLOW_CHANGES)).toHaveAttribute("aria-pressed", "true");
  });

  it("should take a problem back when it is clicked again", () => {
    render(<PickerOnPage />);

    pick(SLOW_CHANGES, SLOW_CHANGES);

    expect(getProblem(SLOW_CHANGES)).toHaveAttribute("aria-pressed", "false");
  });

  describe("cards", () => {
    it("should colour the icon of the service that helps", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      expect(getIcon("technical-debt")).toHaveClass("bg-emphasis");
    });

    it("should colour the icon of a second service", () => {
      render(<PickerOnPage />);

      pick(SLOW_FEATURES);

      expect(getIcon("deployments")).toHaveClass("bg-emphasis");
    });

    it("should leave the icons of other services as they are", () => {
      render(<PickerOnPage />);

      pick(SLOW_FEATURES);

      expect(getIcon("technical-debt")).not.toHaveClass("bg-emphasis");
    });

    it("should keep the answer in sight until the page is laid out", () => {
      render(<PickerOnPage />);

      expect(getAnswer("technical-debt")).not.toHaveClass("roomy:opacity-0");
    });

    it("should hold the answer back once the page is laid out", () => {
      render(<PickerOnPage />);

      finishLayout();

      expect(getAnswer("technical-debt")).toHaveClass("roomy:opacity-0");
    });

    it("should keep the answer to a pick in sight", () => {
      render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_CHANGES);

      expect(getAnswer("technical-debt")).not.toHaveClass(
        "roomy:opacity-0",
        "hidden"
      );
    });

    it("should hold back the answer of a service that only helps as well", () => {
      render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_FEATURES);

      expect(getAnswer("deployments")).toHaveClass("roomy:opacity-0");
    });

    it("should show the answer of a service that is the main one of one pick and the second of another", () => {
      render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_FEATURES, CAREFUL_RELEASES);

      expect(getAnswer("deployments")).not.toHaveClass("roomy:opacity-0");
    });

    it("should hold an answer back until its title has moved", () => {
      render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_CHANGES);

      expect(getAnswer("technical-debt")).toHaveClass("motion-safe:delay-200");
      expect(getTitleRow("technical-debt")).not.toHaveClass(
        "motion-safe:delay-200"
      );
    });

    it("should hold a title back until its answer has faded", () => {
      render(<PickerOnPage />);

      finishLayout();

      expect(getTitleRow("technical-debt")).toHaveClass(
        "motion-safe:delay-200"
      );
      expect(getAnswer("technical-debt")).not.toHaveClass(
        "motion-safe:delay-200"
      );
    });

    it("should rest the title halfway down the space of its answer", () => {
      vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(
        60
      );
      render(<PickerOnPage />);

      finishLayout();

      expect(
        getAnswer("technical-debt").parentElement?.style.getPropertyValue(
          "--resting-title"
        )
      ).toBe("30px");
    });

    it.each(challenges)(
      "should let the text of '$title' be opened without scripts",
      ({ title }) => {
        render(<PickerOnPage />);

        expect(
          within(getRow(title)).getByRole("checkbox", {
            name: `Read more: ${title}`,
          })
        ).not.toBeChecked();
      }
    );

    it("should open the text of a card with the Enter key", () => {
      render(<PickerOnPage />);
      const readMore = within(getRow(DEBT)).getByRole("checkbox");

      fireEvent.keyDown(readMore, { key: "Enter" });

      expect(readMore).toBeChecked();
    });

    it("should leave the text of a card closed when another key is pressed", () => {
      render(<PickerOnPage />);
      const readMore = within(getRow(DEBT)).getByRole("checkbox");

      fireEvent.keyDown(readMore, { key: "Tab" });

      expect(readMore).not.toBeChecked();
    });

    it("should show the text of a card only while it is opened on small screens", () => {
      render(<PickerOnPage />);

      expect(getAnswer("technical-debt")).toHaveClass(
        "hidden",
        "peer-checked:block",
        "roomy:block",
        "unscripted:block"
      );
    });

    it("should offer nothing to open while a pick keeps the text open", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      expect(within(getRow(DEBT)).getByRole("checkbox")).toHaveClass("hidden");
    });
  });

  describe("looking", () => {
    it("should draw the path of a problem under the mouse", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      hover(getProblem(SLOW_CHANGES));

      expect(getLines(container)).toHaveLength(1);
    });

    it("should show the answer to a problem under the mouse", () => {
      render(<PickerOnPage />);
      finishLayout();

      hover(getProblem(SLOW_CHANGES));

      expect(getAnswer("technical-debt")).not.toHaveClass("roomy:opacity-0");
    });

    it("should turn a problem under the mouse yellow", () => {
      render(<PickerOnPage />);

      hover(getProblem(SLOW_CHANGES));

      expect(getProblem(SLOW_CHANGES)).toHaveClass("bg-highlight");
    });

    it("should not pick a problem under the mouse", () => {
      render(<PickerOnPage />);

      hover(getProblem(SLOW_CHANGES));

      expect(getProblem(SLOW_CHANGES)).toHaveAttribute("aria-pressed", "false");
    });

    it("should fade the other problems", () => {
      render(<PickerOnPage />);

      hover(getProblem(SLOW_CHANGES));

      expect(getProblem(SLOW_FEATURES)).toHaveClass("roomy:opacity-50");
      expect(getProblem(MANY_BUGS)).not.toHaveClass("roomy:opacity-50");
    });

    it("should not fade a problem that is picked", () => {
      render(<PickerOnPage />);
      pick(SLOW_FEATURES);

      hover(getProblem(SLOW_CHANGES));

      expect(getProblem(SLOW_FEATURES)).not.toHaveClass("roomy:opacity-50");
    });

    it("should put everything back when the mouse leaves a problem", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();
      hover(getProblem(SLOW_CHANGES));

      fireEvent.pointerLeave(getProblem(SLOW_CHANGES));

      expect(getLines(container)).toEqual([]);
      expect(getAnswer("technical-debt")).toHaveClass("roomy:opacity-0");
    });

    it("should draw the paths to a service under the mouse", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      hover(getAnswer("technical-debt").parentElement as HTMLElement);

      expect(getLines(container)).toHaveLength(2);
    });

    it("should put everything back when the mouse leaves a service", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();
      const answer = getAnswer("technical-debt").parentElement as HTMLElement;
      hover(answer);

      fireEvent.pointerLeave(answer);

      expect(getLines(container)).toEqual([]);
    });

    it("should wait for a tap when a finger touches a problem or a service", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      hover(getProblem(SLOW_CHANGES), "touch");
      hover(getAnswer("technical-debt").parentElement as HTMLElement, "touch");

      expect(getLines(container)).toEqual([]);
    });

    it("should draw the path of a problem reached by keyboard", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      focusByKeyboard(getProblem(SLOW_CHANGES));

      expect(getLines(container)).toHaveLength(1);
    });

    it("should put everything back when the keyboard moves on", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();
      focusByKeyboard(getProblem(SLOW_CHANGES));

      fireEvent.blur(getProblem(SLOW_CHANGES));

      expect(getLines(container)).toEqual([]);
    });

    it("should not count a click as reaching a problem by keyboard", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      focusByKeyboard(getProblem(SLOW_CHANGES), false);

      expect(getLines(container)).toEqual([]);
    });
  });

  describe("scrolling on a touch screen", () => {
    beforeEach(() => {
      isTouchScreen = true;
      vi.stubGlobal("innerHeight", 600);
    });

    it("should highlight the problem that reaches the middle of the screen", () => {
      render(<PickerOnPage />);

      scrollTo({ [SLOW_FEATURES]: 100, [SLOW_CHANGES]: 290 });

      expect(getProblem(SLOW_CHANGES)).toHaveClass("bg-highlight");
    });

    it("should highlight the problem in the middle when the page is ready after the scroll", async () => {
      placeProblems({ [SLOW_FEATURES]: 100, [SLOW_CHANGES]: 290 });

      render(<PickerOnPage />);

      await waitFor(() =>
        expect(getProblem(SLOW_CHANGES)).toHaveClass("bg-highlight")
      );
    });

    it("should stop highlighting a problem once the next one is reached", () => {
      render(<PickerOnPage />);
      scrollTo({ [SLOW_FEATURES]: 290 });

      scrollTo({ [SLOW_FEATURES]: 100, [SLOW_CHANGES]: 290 });

      expect(getProblem(SLOW_FEATURES)).not.toHaveClass("bg-highlight");
    });

    it("should colour the icon of the service that helps", () => {
      render(<PickerOnPage />);

      scrollTo({ [SLOW_CHANGES]: 290 });

      expect(getIcon("technical-debt")).toHaveClass("bg-emphasis");
    });

    it("should not pick the problem", () => {
      render(<PickerOnPage />);

      scrollTo({ [SLOW_CHANGES]: 290 });

      expect(getProblem(SLOW_CHANGES)).toHaveAttribute("aria-pressed", "false");
    });

    it("should not dim the other problems", () => {
      render(<PickerOnPage />);

      scrollTo({ [SLOW_CHANGES]: 290 });

      expect(getProblem(CAREFUL_RELEASES)).not.toHaveClass("roomy:opacity-50");
    });

    it("should highlight only the problem under a mouse when there is one", () => {
      render(<PickerOnPage />);
      scrollTo({ [SLOW_CHANGES]: 290 });

      hover(getProblem(CAREFUL_RELEASES));

      expect(getProblem(SLOW_CHANGES)).not.toHaveClass("bg-highlight");
    });

    it("should colour the icon of the service when the browser has translated the problem", () => {
      const translation = "Kleine Änderungen dauern Wochen";
      render(<PickerOnPage />);
      screen.getByText(SLOW_CHANGES).textContent = translation;

      scrollTo({ [translation]: 290 });

      expect(getIcon("technical-debt")).toHaveClass("bg-emphasis");
    });

    it("should highlight nothing before the first problem is reached", () => {
      render(<PickerOnPage />);

      scrollTo({ [SLOW_FEATURES]: 310 });

      expect(getProblem(SLOW_FEATURES)).not.toHaveClass("bg-highlight");
    });

    it("should highlight nothing once the problems are scrolled past", () => {
      render(<PickerOnPage />);

      scrollTo({ [SLOW_FEATURES]: -900 }, 290);

      expect(getProblem(SLOW_FEATURES)).not.toHaveClass("bg-highlight");
    });

    it("should not fail when the page still scrolls while the visitor leaves it", () => {
      const addListener = vi.spyOn(window, "addEventListener");
      const { unmount } = render(<PickerOnPage />);
      const followScroll = addListener.mock.calls.find(
        ([type]) => type === "scroll"
      )?.[1] as EventListener;

      unmount();

      expect(() => followScroll(new Event("scroll"))).not.toThrow();
    });

    it("should stop following the scroll when the visitor leaves the page", () => {
      const removeListener = vi.spyOn(window, "removeEventListener");
      const { unmount } = render(<PickerOnPage />);

      unmount();

      expect(removeListener).toHaveBeenCalledWith(
        "scroll",
        expect.any(Function)
      );
    });
  });

  it("should not highlight a problem on scroll when there is a mouse", () => {
    render(<PickerOnPage />);
    vi.stubGlobal("innerHeight", 600);

    scrollTo({ [SLOW_CHANGES]: 290 });

    expect(getProblem(SLOW_CHANGES)).not.toHaveClass("bg-highlight");
  });

  describe("example", () => {
    beforeEach(() => {
      canHoverAndMove = true;
      vi.useFakeTimers();
    });

    afterEach(() => vi.useRealTimers());

    it("should show the path of the first problem when the problems come into view", () => {
      render(<PickerOnPage />);

      reportRowInView(true);

      expect(getProblem(SLOW_FEATURES)).toHaveClass("bg-highlight");
    });

    it("should wait until the problems are in view", () => {
      render(<PickerOnPage />);

      reportRowInView(false);

      expect(getProblem(SLOW_FEATURES)).not.toHaveClass("bg-highlight");
    });

    it("should end by itself", () => {
      render(<PickerOnPage />);
      reportRowInView(true);

      act(() => vi.advanceTimersByTime(3000));

      expect(getProblem(SLOW_FEATURES)).not.toHaveClass("bg-highlight");
    });

    it("should make way for a problem under the mouse", () => {
      render(<PickerOnPage />);
      reportRowInView(true);
      hover(getProblem(SLOW_CHANGES));

      act(() => vi.advanceTimersByTime(3000));

      expect(getProblem(SLOW_FEATURES)).not.toHaveClass("bg-highlight");
      expect(getProblem(SLOW_CHANGES)).toHaveClass("bg-highlight");
    });

    it("should stay away when the visitor was faster", () => {
      render(<PickerOnPage />);
      hover(getProblem(SLOW_CHANGES));

      reportRowInView(true);

      expect(getProblem(SLOW_FEATURES)).not.toHaveClass("bg-highlight");
    });

    it("should stay away when the visitor comes back with picks", () => {
      render(<PickerOnPage firstPicks={[SLOW_CHANGES]} />);

      reportRowInView(true);

      expect(getProblem(SLOW_FEATURES)).not.toHaveClass("bg-highlight");
    });

    it("should stay away on touch screens and with reduced motion", () => {
      canHoverAndMove = false;

      render(<PickerOnPage />);

      expect(ControllableIntersectionObserver.latest).toBeUndefined();
    });

    it("should stop waiting when it leaves the page", () => {
      const { unmount } = render(<PickerOnPage />);

      unmount();

      expect(
        ControllableIntersectionObserver.latest?.disconnect
      ).toHaveBeenCalled();
    });
  });

  describe("lines", () => {
    it("should draw a line from a pick to its service", () => {
      placeDots({
        picker: { left: 100, top: 1000 },
        [SLOW_CHANGES]: { left: 300, top: 1050 },
        "technical-debt": { left: 400, top: 1090 },
      });
      const { container } = render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_CHANGES);

      expect(getLines(container).map((line) => line.getAttribute("d"))).toEqual(
        ["M205 55C260 55 250 95 305 95"]
      );
    });

    it("should draw a thinner line to a second service", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_FEATURES);

      const [main, second] = getLines(container).map((line) =>
        Number(line.getAttribute("stroke-width"))
      );
      expect(second).toBeLessThan(main ?? 0);
    });

    it("should remove the line when a pick is taken back", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_CHANGES, SLOW_CHANGES);

      expect(getLines(container)).toEqual([]);
    });

    it("should remove both lines when a pick with two services is taken back", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_FEATURES, SLOW_CHANGES, SLOW_FEATURES);

      expect(getLines(container)).toHaveLength(1);
    });

    it("should wait with the lines when a problem is picked before the page is laid out", () => {
      const { container } = render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      expect(getLines(container)).toEqual([]);
      expect(getProblem(SLOW_CHANGES)).toHaveAttribute("aria-pressed", "true");
    });

    it("should not redraw while the browser measures the page for the first time", () => {
      const { container } = render(
        <PickerOnPage firstPicks={[SLOW_CHANGES]} />
      );

      act(() => {
        ControllableResizeObserver.latest.notify();
        expect(getLines(container)).toEqual([]);
      });
    });

    it("should move the lines along when the layout changes", () => {
      const { container } = render(<PickerOnPage />);
      placeDots({ "technical-debt": { left: 100, top: 0 } });
      finishLayout();
      pick(SLOW_CHANGES);

      placeDots({ "technical-debt": { left: 200, top: 0 } });
      finishLayout();

      expect(getLines(container)[0]?.getAttribute("d")).toMatch(
        /^M5 5C.* 205 5$/
      );
    });

    it("should move the lines before the new layout is painted", () => {
      const { container } = render(<PickerOnPage />);
      placeDots({ "technical-debt": { left: 100, top: 0 } });
      finishLayout();
      pick(SLOW_CHANGES);
      vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false);

      placeDots({ "technical-debt": { left: 200, top: 0 } });
      ControllableResizeObserver.latest.notify();

      expect(getLines(container)[0]?.getAttribute("d")).toMatch(
        /^M5 5C.* 205 5$/
      );
    });

    it("should keep the same line when the layout changes so that it is not drawn again", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();
      pick(SLOW_CHANGES);
      const [line] = getLines(container);

      placeDots({ "technical-debt": { left: 200, top: 0 } });
      finishLayout();

      expect(getLines(container)[0]).toBe(line);
    });

    it("should follow the size of every row", () => {
      render(<PickerOnPage />);

      const observed = ControllableResizeObserver.latest.observe.mock.calls.map(
        ([element]) => element
      );

      expect(observed).toEqual(
        expect.arrayContaining(challenges.map(({ title }) => getRow(title)))
      );
    });

    it("should stop following the layout when it leaves the page", () => {
      const { unmount } = render(<PickerOnPage />);

      unmount();

      expect(ControllableResizeObserver.latest.disconnect).toHaveBeenCalled();
    });

    it("should draw the lines only for visitors who accept motion", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_CHANGES);

      expect(getLines(container)[0]?.getAttribute("class")).toMatch(
        /^motion-safe:animate-/
      );
    });

    it("should leave the line to a second service out on small screens", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_FEATURES);

      expect(getLines(container)[1]?.parentElement).toHaveClass(
        "hidden",
        "roomy:inline"
      );
    });

    it("should end every line in a dot", () => {
      placeDots({ "technical-debt": { left: 400, top: 90 } });
      const { container } = render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_CHANGES);

      const dot = container.querySelector("circle");
      expect(dot).toHaveAttribute("cx", "405");
      expect(dot).toHaveAttribute("cy", "95");
    });

    it("should hide the lines from screen readers", () => {
      const { container } = render(<PickerOnPage />);
      finishLayout();

      pick(SLOW_CHANGES);

      expect(getLines(container)[0]?.closest("svg")).toHaveAttribute(
        "aria-hidden",
        "true"
      );
    });
  });

  describe("high-contrast themes", () => {
    it("should keep the words of a picked problem readable", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      expect(screen.getByText(SLOW_CHANGES)).toHaveClass(
        "forced-colors:forced-color-adjust-none",
        "forced-colors:text-[HighlightText]"
      );
    });

    it("should leave the words of other problems to the theme", () => {
      render(<PickerOnPage />);

      expect(screen.getByText(SLOW_CHANGES)).not.toHaveClass(
        "forced-colors:forced-color-adjust-none"
      );
    });
  });

  describe("announcements", () => {
    it("should be read to screen readers only", () => {
      render(<PickerOnPage />);

      expect(screen.getByRole("status")).toHaveClass("sr-only");
    });

    it("should stay silent before a pick", () => {
      render(<PickerOnPage />);

      expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });

    it("should name the service that helps", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      expect(screen.getByRole("status")).toHaveTextContent(
        `Service: ${DEBT}. 1 pick in your message.`
      );
    });

    it("should name a second service as well", () => {
      render(<PickerOnPage />);

      pick(SLOW_FEATURES);

      expect(screen.getByRole("status")).toHaveTextContent(
        `Service: ${DELIVERY}. Also: ${DEPLOYMENTS}. 1 pick in your message.`
      );
    });

    it("should count the picks so that every pick is announced", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES, MANY_BUGS);

      expect(screen.getByRole("status")).toHaveTextContent(
        "2 picks in your message."
      );
    });

    it("should say when a pick is taken back", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES, MANY_BUGS, MANY_BUGS);

      expect(screen.getByRole("status")).toHaveTextContent(
        "Removed. 1 pick in your message."
      );
    });
  });

  describe("reach out bar", () => {
    it("should stay away before a pick", () => {
      render(<PickerOnPage />);

      expect(
        screen.queryByRole("button", { name: /Reach out/ })
      ).not.toBeInTheDocument();
    });

    it("should offer to reach out after a pick", () => {
      render(<PickerOnPage />);
      pick(SLOW_CHANGES);

      fireEvent.click(screen.getByRole("button", { name: /Reach out/ }));

      expect(onReachOut).toHaveBeenCalledTimes(1);
    });

    it("should say how many picks are in the message", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES, MANY_BUGS);

      expect(
        screen.getByRole("button", { name: /Reach out/ }).parentElement
      ).toHaveTextContent("2 picks in your message");
    });

    it("should hide when the closing button is in view", () => {
      const { rerender } = render(<PickerOnPage />);
      pick(SLOW_CHANGES);

      rerender(<PickerOnPage isReachOutInView />);

      expect(
        screen.getByRole("button", { name: /Reach out/ }).parentElement
      ).toHaveClass("invisible");
    });

    it("should stay while the keyboard is on it", () => {
      const { rerender } = render(<PickerOnPage />);
      pick(SLOW_CHANGES);

      rerender(<PickerOnPage isReachOutInView />);

      expect(
        screen.getByRole("button", { name: /Reach out/ }).parentElement
      ).toHaveClass("has-[:focus-visible]:visible");
    });

    it("should record its clicks apart from the other buttons", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      const reachOut = screen.getByRole("button", { name: /Reach out/ });
      expect(reachOut).toHaveAttribute("data-umami-event", "Reach out");
      expect(reachOut).toHaveAttribute(
        "data-umami-event-location",
        "Services picker"
      );
    });

    it("should let taps through where it is not shown", () => {
      const { container } = render(<PickerOnPage />);

      expect(container.querySelector(".picks-bar")).toHaveClass(
        "pointer-events-none"
      );
    });
  });

  describe("keeping a pick in view", () => {
    it("should glide just enough to show the picked problem and its answer", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      expect(glideTo).toHaveBeenCalledExactlyOnceWith(getRow(DEBT), "nearest");
    });
  });
});
