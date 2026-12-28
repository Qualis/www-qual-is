import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { challenges, type Challenge, type ChallengeId } from "./challenges";
import { ServicePicker } from "./service-picker";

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

class ControllableResizeObserver {
  static latest: ControllableResizeObserver;

  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(readonly notify: () => void) {
    ControllableResizeObserver.latest = this;
  }
}

const onReachOut = vi.fn();
const scrollIntoView = vi.fn();
let isReducedMotionPreferred = false;

function PickerOnPage({ isReachOutInView = false }) {
  const [picks, setPicks] = React.useState<readonly string[]>([]);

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

function finishLayout() {
  act(() => ControllableResizeObserver.latest.notify());
}

function translatePage(container: HTMLElement) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) {
    texts.push(walker.currentNode as Text);
  }
  texts.forEach((text) => {
    const translation = document.createElement("font");
    translation.textContent = text.data;
    text.replaceWith(translation);
  });
}

function getLines(container: HTMLElement) {
  return Array.from(container.querySelectorAll("path[pathLength='1']"));
}

beforeEach(() => {
  isReducedMotionPreferred = false;
  vi.stubGlobal("ResizeObserver", ControllableResizeObserver);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") && isReducedMotionPreferred,
  }));
  Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  onReachOut.mockReset();
  scrollIntoView.mockReset();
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
    it("should mark the words of the card that match a pick", () => {
      const { container } = render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      expect(
        Array.from(
          container.querySelectorAll("mark"),
          (mark) => mark.textContent
        )
      ).toEqual([slowChanges?.phrase]);
    });

    it("should keep the text of a card whole when the browser has translated the page", () => {
      const { container } = render(<PickerOnPage />);
      translatePage(container);

      pick(SLOW_CHANGES);

      expect(getRow(DEBT)).toHaveTextContent(
        getChallenge("technical-debt").description
      );
    });

    it("should mark nothing before a pick", () => {
      const { container } = render(<PickerOnPage />);

      expect(container.querySelector("mark")).not.toBeInTheDocument();
    });

    it("should highlight the card of the main service", () => {
      const { container } = render(<PickerOnPage />);

      pick(SLOW_FEATURES);

      expect(
        container.querySelector("[data-dot='growth-bottleneck']")
      ).toHaveClass("bg-highlight");
    });

    it("should set the card of a second service apart from the main one", () => {
      const { container } = render(<PickerOnPage />);

      pick(SLOW_FEATURES);

      const dot = container.querySelector("[data-dot='deployments']");
      expect(dot).toHaveClass("bg-primary");
      expect(dot).not.toHaveClass("bg-highlight");
    });

    it("should highlight a card that is the main service of one pick and the second of another", () => {
      const { container } = render(<PickerOnPage />);

      pick(SLOW_FEATURES, CAREFUL_RELEASES);

      expect(container.querySelector("[data-dot='deployments']")).toHaveClass(
        "bg-highlight"
      );
    });

    it("should leave the cards of other services as they are", () => {
      const { container } = render(<PickerOnPage />);

      pick(SLOW_FEATURES);

      const dot = container.querySelector("[data-dot='technical-debt']");
      expect(dot).not.toHaveClass("bg-primary");
      expect(dot).not.toHaveClass("bg-highlight");
    });

    it("should fill the icon of a matching card", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      expect(getRow(DEBT).querySelector("svg")?.parentElement).toHaveClass(
        "bg-highlight"
      );
    });

    it.each(challenges)(
      "should let the text of '$title' be opened without scripts",
      ({ title }) => {
        render(<PickerOnPage />);

        expect(
          within(getRow(title)).getByRole("checkbox", {
            name: (name) =>
              name.startsWith("Read more") && name.endsWith(`: ${title}`),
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

      const { nextElementSibling: heading } = within(getRow(DEBT)).getByRole(
        "checkbox"
      );

      expect(heading?.nextElementSibling).toHaveClass(
        "hidden",
        "peer-checked:block",
        "roomy:block",
        "unscripted:block"
      );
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
        ["M205 55L305 95"]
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

    it("should move the lines along when the layout changes", () => {
      const { container } = render(<PickerOnPage />);
      placeDots({ "technical-debt": { left: 100, top: 0 } });
      finishLayout();
      pick(SLOW_CHANGES);

      placeDots({ "technical-debt": { left: 200, top: 0 } });
      finishLayout();

      expect(getLines(container)[0]).toHaveAttribute("d", "M5 5L205 5");
    });

    it("should move the lines before the new layout is painted", () => {
      const { container } = render(<PickerOnPage />);
      placeDots({ "technical-debt": { left: 100, top: 0 } });
      finishLayout();
      pick(SLOW_CHANGES);
      vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false);

      placeDots({ "technical-debt": { left: 200, top: 0 } });
      ControllableResizeObserver.latest.notify();

      expect(getLines(container)[0]).toHaveAttribute("d", "M5 5L205 5");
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

    it("should follow the size of everything a line is attached to", () => {
      const { container } = render(<PickerOnPage />);

      const observed = ControllableResizeObserver.latest.observe.mock.calls.map(
        ([element]) => element
      );

      expect(observed).toEqual(
        expect.arrayContaining(
          Array.from(
            container.querySelectorAll("[data-dot]"),
            (dot) => dot.parentElement
          )
        )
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
    it("should scroll just enough to show the picked problem", () => {
      render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      expect(scrollIntoView.mock.contexts).toEqual([getProblem(SLOW_CHANGES)]);
      expect(scrollIntoView).toHaveBeenCalledWith({
        block: "nearest",
        behavior: "smooth",
      });
    });

    it("should jump instead of scrolling when reduced motion is preferred", () => {
      isReducedMotionPreferred = true;
      render(<PickerOnPage />);

      pick(SLOW_CHANGES);

      expect(scrollIntoView).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: "auto" })
      );
    });
  });
});
