import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Milestones } from "./milestones";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
  }: {
    href: string;
    children: React.ReactNode;
  }) => <a href={href}>{children}</a>,
}));

class ControllableIntersectionObserver {
  static latest: ControllableIntersectionObserver;

  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(
    private readonly notify: (
      entries: readonly Pick<IntersectionObserverEntry, "isIntersecting">[]
    ) => void,
    readonly options: IntersectionObserverInit
  ) {
    ControllableIntersectionObserver.latest = this;
  }

  report(...sightings: boolean[]) {
    act(() =>
      this.notify(sightings.map((isIntersecting) => ({ isIntersecting })))
    );
  }
}

function getPace(name: string) {
  return screen.getByRole("button", { name });
}

function choosePace(name: string) {
  fireEvent.click(getPace(name));
}

function getWeeks() {
  return screen.getAllByText(/^By week/).map(({ textContent }) => textContent);
}

function getBoard() {
  return screen.getByRole("list").parentElement as HTMLElement;
}

function getStyleValues(selector: string, property: string) {
  return Array.from(
    getBoard().querySelectorAll<HTMLElement>(selector),
    ({ style }) => style.getPropertyValue(property)
  );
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

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", ControllableIntersectionObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Milestones", () => {
  it("should say what the section shows", () => {
    render(<Milestones />);

    expect(
      screen.getByRole("heading", { level: 2, name: "What you get, and when" })
    ).toBeInTheDocument();
  });

  it("should name what a client has by each milestone", () => {
    render(<Milestones />);

    expect(
      screen
        .getAllByRole("listitem")
        .map((milestone) => milestone.querySelector("p")?.textContent)
    ).toEqual([
      "A list of urgent risks, each with an owner",
      "A written assessment with three priorities, and a baseline to measure against",
      "The big decision made, a plan for the next quarter, and one improvement finished",
      "Results against the baseline, work handed to your team, and a recommendation on what happens next",
    ]);
  });

  it("should offer one, two or three days a week", () => {
    render(<Milestones />);

    const choice = screen.getByRole("group", { name: "How many days a week?" });

    expect(
      within(choice)
        .getAllByRole("button")
        .map(({ textContent }) => textContent)
    ).toEqual(["1 day", "2 days", "3 days"]);
  });

  it("should start at two days a week", () => {
    render(<Milestones />);

    expect(getPace("2 days")).toHaveAttribute("aria-pressed", "true");
  });

  it("should mark only the chosen pace", () => {
    render(<Milestones />);

    choosePace("3 days");

    expect(screen.getAllByRole("button", { pressed: true })).toEqual([
      getPace("3 days"),
    ]);
  });

  it.each([
    ["1 day", ["By week 4", "By week 8", "By week 16", "By week 26"]],
    ["2 days", ["By week 2", "By week 4", "By week 8", "By week 13"]],
    ["3 days", ["By week 2", "By week 3", "By week 6", "By week 9"]],
  ])("should name the week of each milestone at %s a week", (pace, weeks) => {
    render(<Milestones />);

    choosePace(pace);

    expect(getWeeks()).toEqual(weeks);
  });

  it.each([
    ["1 day", "The same 26 working days, spread over half a year."],
    [
      "2 days",
      "26 working days in 13 weeks, with meetings included and holidays not counted.",
    ],
    [
      "3 days",
      "The same 26 working days in 9 weeks. This only works if your team has the time to answer questions at that pace.",
    ],
  ])("should explain and announce what %s a week means", (pace, meaning) => {
    render(<Milestones />);
    const announcement = screen.getByRole("status");

    choosePace(pace);

    expect(announcement).toHaveTextContent(meaning);
  });

  it("should link to the post that the milestones come from", () => {
    render(<Milestones />);

    expect(
      screen.getByRole("link", { name: "What to expect in the first 90 days" })
    ).toHaveAttribute("href", "/posts/fractional-cto-first-90-days");
  });

  it("should show the new weeks on a page that the browser has translated", () => {
    const { container } = render(<Milestones />);
    translatePage(container);

    choosePace("1 day");

    expect(getWeeks()).toEqual([
      "By week 4",
      "By week 8",
      "By week 16",
      "By week 26",
    ]);
  });

  describe("picture", () => {
    it.each([
      ["1 day", [4 / 26, 8 / 26, 16 / 26, 1]],
      ["2 days", [2 / 26, 4 / 26, 8 / 26, 13 / 26]],
      ["3 days", [2 / 26, 3 / 26, 6 / 26, 9 / 26]],
    ])(
      "should place each milestone at its week on the line at %s a week",
      (pace, places) => {
        render(<Milestones />);

        choosePace(pace);

        expect(
          getStyleValues(".milestones-mark", "--along").map(Number)
        ).toEqual(places);
      }
    );

    it.each([
      ["1 day", 1],
      ["2 days", 13 / 26],
      ["3 days", 9 / 26],
    ])(
      "should light the line as far as the last milestone at %s a week",
      (pace, place) => {
        render(<Milestones />);

        choosePace(pace);

        expect(
          getStyleValues(".milestones-progress", "--along").map(Number)
        ).toEqual([place]);
      }
    );

    it("should connect each milestone to the middle of its own card", () => {
      render(<Milestones />);

      expect(getStyleValues(".milestones-mark", "--card").map(Number)).toEqual([
        1 / 8,
        3 / 8,
        5 / 8,
        7 / 8,
      ]);
    });

    it("should reach the milestones in step with the line", () => {
      render(<Milestones />);

      expect(getStyleValues(".milestones-mark", "--reached-at")).toEqual([
        "0.4s",
        "0.8s",
        "1.6s",
        "2.6s",
      ]);
    });

    it("should finish lighting the line as the last milestone is reached", () => {
      render(<Milestones />);

      expect(getStyleValues(".milestones-progress", "--reached-at")).toEqual([
        "2.6s",
      ]);
    });

    it("should light each card when its own milestone is reached", () => {
      render(<Milestones />);

      expect(getStyleValues("li", "--reached-at")).toEqual([
        "0.4s",
        "0.8s",
        "1.6s",
        "2.6s",
      ]);
    });

    it("should mark every week from the start to week 26", () => {
      render(<Milestones />);

      expect(
        getBoard().querySelectorAll(".milestones-progress span")
      ).toHaveLength(27);
    });

    it("should keep the picture itself from being read out", () => {
      render(<Milestones />);

      expect(
        getBoard()
          .querySelector(".milestones-progress")
          ?.closest("[aria-hidden='true']")
      ).toBeInTheDocument();
    });

    it.each(["Start", "Week 26"])(
      "should keep the label '%s' from being read out",
      (label) => {
        render(<Milestones />);

        expect(
          screen.getByText(label).closest("[aria-hidden='true']")
        ).not.toBeNull();
      }
    );
  });

  describe("drawing", () => {
    it("should draw the line without waiting for the page's scripts", () => {
      render(<Milestones />);

      expect(getBoard()).not.toHaveClass("milestones-waiting");
    });

    it("should watch the line and its cards", () => {
      render(<Milestones />);

      expect(
        ControllableIntersectionObserver.latest.observe
      ).toHaveBeenCalledExactlyOnceWith(getBoard());
    });

    it("should hold the drawing while the milestones are out of view", () => {
      render(<Milestones />);

      ControllableIntersectionObserver.latest.report(false);

      expect(getBoard()).toHaveClass("milestones-waiting");
    });

    it("should draw the line when the milestones come into view", () => {
      render(<Milestones />);
      ControllableIntersectionObserver.latest.report(false);

      ControllableIntersectionObserver.latest.report(true);

      expect(getBoard()).not.toHaveClass("milestones-waiting");
    });

    it("should draw the line when a fast scroll passes the milestones between reports", () => {
      render(<Milestones />);
      ControllableIntersectionObserver.latest.report(false);

      ControllableIntersectionObserver.latest.report(true, false);

      expect(getBoard()).not.toHaveClass("milestones-waiting");
    });

    it("should draw the line when a pace is chosen before the milestones come into view", () => {
      render(<Milestones />);
      ControllableIntersectionObserver.latest.report(false);

      choosePace("1 day");

      expect(getBoard()).not.toHaveClass("milestones-waiting");
    });

    it("should wait until the milestones have risen into the upper part of the screen", () => {
      render(<Milestones />);

      expect(ControllableIntersectionObserver.latest.options.rootMargin).toBe(
        "0px 0px -30% 0px"
      );
    });

    it("should keep watching until the line is drawn", () => {
      render(<Milestones />);

      ControllableIntersectionObserver.latest.report(false);

      expect(
        ControllableIntersectionObserver.latest.disconnect
      ).not.toHaveBeenCalled();
    });

    it("should stop watching once the line is drawn", () => {
      render(<Milestones />);

      ControllableIntersectionObserver.latest.report(true);

      expect(
        ControllableIntersectionObserver.latest.disconnect
      ).toHaveBeenCalled();
    });

    it("should stop watching when the section is removed", () => {
      const { unmount } = render(<Milestones />);

      unmount();

      expect(
        ControllableIntersectionObserver.latest.disconnect
      ).toHaveBeenCalled();
    });
  });
});
