import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  type MockInstance,
} from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type { LinkProps } from "next/link";
import { ReadingLine } from "./reading-line";

const { stopNextNavigation } = vi.hoisted(() => ({
  stopNextNavigation: vi.fn(),
}));

vi.mock("next/link", () => ({
  default: ({
    onNavigate,
    prefetch: _prefetch,
    children,
    ...anchorProps
  }: LinkProps<string> & React.ComponentProps<"a">) => (
    <a
      {...anchorProps}
      onClick={(event) => {
        event.preventDefault();
        onNavigate?.({ preventDefault: stopNextNavigation });
      }}
    >
      {children}
    </a>
  ),
}));

const SECTIONS = [
  { id: "post-start", title: "Start", words: 230 },
  { id: "problem", title: "Problem", words: 460 },
  { id: "fix", title: "Fix", words: 230 },
];
const SECTIONS_WITH_SUBHEADINGS = [
  { id: "post-start", title: "Start", words: 230 },
  {
    id: "problem",
    title: "Problem",
    words: 115,
    subsections: [
      { id: "cause", title: "Cause", words: 230 },
      { id: "effect", title: "Effect", words: 115 },
    ],
  },
  { id: "fix", title: "Fix", words: 230 },
];
const HEADING_TOPS: Record<string, number> = {
  problem: 1000,
  cause: 1400,
  effect: 2200,
  fix: 3000,
};
const LATE_HEADING_TOPS = { problem: 3500, fix: 3700 };
const CLOSE_HEADING_TOPS = { problem: 1000, fix: 1120 };
const POST_HEIGHT = 4000;
const SCREEN_HEIGHT = 700;
const END_OF_POST = POST_HEIGHT - SCREEN_HEIGHT;

let headingTops: Record<string, number>;
let screenHeight: number;
let measureScreen: MockInstance<() => number>;

function renderReadingLine(sections = SECTIONS) {
  return render(
    <ReadingLine sections={sections}>
      <h2 id="problem">Problem heading</h2>
      <h3 id="cause">Cause heading</h3>
      <h3 id="effect">Effect heading</h3>
      <h2 id="fix">Fix heading</h2>
    </ReadingLine>
  );
}

function scrollPostTo(distance: number) {
  act(() => {
    window.scrollY = distance;
    window.dispatchEvent(new Event("scroll"));
  });
}

function getSectionLink(name: string) {
  return screen.getByRole("link", { name });
}

function getCurrentSections() {
  return screen
    .getAllByRole("link")
    .filter((link) => link.hasAttribute("aria-current"))
    .map((link) => link.textContent);
}

function getNodes() {
  return screen
    .getAllByRole("link")
    .map((link) => link.parentElement as HTMLElement);
}

function getFills() {
  return getNodes().map((node) =>
    Number(node.style.getPropertyValue("--fill"))
  );
}

describe("ReadingLine", () => {
  beforeEach(() => {
    headingTops = HEADING_TOPS;
    screenHeight = SCREEN_HEIGHT;
    window.scrollY = 0;
    measureScreen = vi
      .spyOn(document.documentElement, "clientHeight", "get")
      .mockImplementation(() => screenHeight);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        const top = (headingTops[this.id] ?? 0) - window.scrollY;
        return { top, bottom: top + POST_HEIGHT } as DOMRect;
      }
    );
    document.head.innerHTML =
      "<style>html { scroll-padding-top: 100px }</style>";
    history.replaceState(null, "", "/posts/example");
    vi.spyOn(HTMLElement.prototype, "scrollIntoView").mockImplementation(
      () => {}
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.head.innerHTML = "";
  });

  it("should show the post", () => {
    renderReadingLine();

    expect(screen.getByText("Problem heading")).toBeInTheDocument();
  });

  it("should link to every section", () => {
    renderReadingLine();

    expect(
      screen.getAllByRole("link").map((link) => link.getAttribute("href"))
    ).toEqual(["#post-start", "#problem", "#fix", "#post-end"]);
  });

  it("should give the start link a target", () => {
    const { container } = renderReadingLine();

    expect(container.querySelector("#post-start")).toContainElement(
      screen.getByText("Problem heading")
    );
  });

  it("should size each section by its words", () => {
    renderReadingLine();

    expect(getNodes().map((node) => node.style.flexGrow)).toEqual([
      "230",
      "460",
      "230",
      "0",
    ]);
  });

  it("should mark the start as current before the reader scrolls", () => {
    renderReadingLine();

    expect(getCurrentSections()).toEqual(["Start"]);
  });

  it("should mark a section as current once its heading is a third of the way down", () => {
    renderReadingLine();

    scrollPostTo(699);
    const sectionsJustBefore = getCurrentSections();
    scrollPostTo(700);

    expect(sectionsJustBefore).toEqual(["Start"]);
    expect(getCurrentSections()).toEqual(["Problem"]);
  });

  it("should match headings to sections when the post has no introduction", () => {
    renderReadingLine(SECTIONS.slice(1));

    scrollPostTo(900);

    expect(getCurrentSections()).toEqual(["Problem"]);
  });

  it("should fill the line up to the reader", () => {
    renderReadingLine();

    scrollPostTo(1700);

    expect(getFills()).toEqual([1, 0.5, 0, 0]);
  });

  it("should fill the line when the end of the post is on screen", () => {
    renderReadingLine();

    scrollPostTo(END_OF_POST);

    expect(getFills()).toEqual([1, 1, 1, 0]);
  });

  it("should follow the reader when the post opens part way down", () => {
    window.scrollY = 1700;

    renderReadingLine();

    expect(getFills()).toEqual([1, 0.5, 0, 0]);
  });

  it("should follow the reader when the window changes size", () => {
    renderReadingLine();

    screenHeight = POST_HEIGHT;
    fireEvent(window, new Event("resize"));

    expect(getFills()).toEqual([1, 1, 1, 0]);
  });

  it("should stop following the reader when the post closes", () => {
    const { unmount } = renderReadingLine();

    unmount();
    measureScreen.mockClear();
    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("resize"));

    expect(measureScreen).not.toHaveBeenCalled();
  });

  it("should show the minutes left for the unread part", () => {
    renderReadingLine();

    scrollPostTo(1700);

    expect(screen.getByText("2 min left")).toBeInTheDocument();
  });

  it("should not say the post is finished while its last section is unread", () => {
    renderReadingLine();

    scrollPostTo(3050);

    expect(screen.getByText("1 min left")).toBeInTheDocument();
  });

  it("should say only that the post is finished at the end", () => {
    renderReadingLine();

    scrollPostTo(END_OF_POST);

    expect(screen.getByRole("paragraph")).toHaveTextContent(/^Finished$/);
  });

  it("should not draw a line after the end", () => {
    renderReadingLine();

    expect(
      getNodes().map((node) => node.querySelectorAll(".origin-left").length)
    ).toEqual([1, 1, 1, 0]);
  });

  it("should put the target of the end link after the post", () => {
    const { container } = renderReadingLine();

    expect(container.querySelector("#post-end")).toBe(
      container.querySelector("#post-start")?.lastElementChild
    );
  });

  it("should name the current section beside the minutes left", () => {
    renderReadingLine();

    scrollPostTo(1700);

    expect(screen.getByRole("paragraph")).toHaveTextContent(
      /^Problem\s*2 min left$/
    );
  });

  it("should fill the dots of the sections already read", () => {
    renderReadingLine();

    scrollPostTo(900);

    expect(getSectionLink("Start").querySelector(".rounded-full")).toHaveClass(
      "bg-primary"
    );
  });

  it("should follow the reader when the browser gives no top offset", () => {
    document.head.innerHTML = "";
    renderReadingLine();

    scrollPostTo(1000);

    expect(getCurrentSections()).toEqual(["Problem"]);
  });

  it("should keep the current section in view when the list is taller than the window", () => {
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockReturnValue(500);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(300);
    renderReadingLine();

    scrollPostTo(900);

    expect(screen.getByRole("navigation").scrollTop).toBe(350);
  });

  it("should say when the post is finished", () => {
    renderReadingLine();

    scrollPostTo(END_OF_POST);

    expect(screen.getByText("Finished")).toBeInTheDocument();
  });

  it("should mark the end as current when the post is finished", () => {
    renderReadingLine();

    scrollPostTo(END_OF_POST);

    expect(getCurrentSections()).toEqual(["End"]);
  });

  describe("when the reader picks a section", () => {
    function getProblemHeading() {
      return screen.getByRole("heading", { name: "Problem heading" });
    }

    function pickProblem() {
      fireEvent.click(getSectionLink("Problem"));
    }

    function preferReducedMotion(isPreferred: boolean) {
      vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: isPreferred,
      } as MediaQueryList);
    }

    it("should scroll smoothly to its heading", () => {
      preferReducedMotion(false);
      renderReadingLine();

      pickProblem();

      const scroll = vi.mocked(getProblemHeading().scrollIntoView);
      expect(scroll.mock.contexts).toEqual([getProblemHeading()]);
      expect(scroll).toHaveBeenCalledWith({ behavior: "smooth" });
    });

    it("should jump to its heading when the reader prefers reduced motion", () => {
      preferReducedMotion(true);
      renderReadingLine();

      pickProblem();

      expect(getProblemHeading().scrollIntoView).toHaveBeenCalledWith({
        behavior: "auto",
      });
    });

    it("should move keyboard focus to its heading", () => {
      renderReadingLine();

      pickProblem();

      expect(getProblemHeading()).toHaveFocus();
    });

    it("should not load the post again", () => {
      stopNextNavigation.mockClear();
      renderReadingLine();

      pickProblem();

      expect(stopNextNavigation).toHaveBeenCalledOnce();
    });

    it("should put the section in the address", () => {
      renderReadingLine();

      pickProblem();

      expect(window.location.hash).toBe("#problem");
    });

    it("should add one history entry when the same section is picked twice", () => {
      renderReadingLine();
      const entriesBefore = history.length;

      pickProblem();
      pickProblem();

      expect(history.length).toBe(entriesBefore + 1);
    });
  });

  describe("when headings are too close to the end to reach the top", () => {
    beforeEach(() => {
      headingTops = LATE_HEADING_TOPS;
    });

    it("should still give each section a turn", () => {
      renderReadingLine();

      scrollPostTo(END_OF_POST - 90);

      expect(getCurrentSections()).toEqual(["Problem"]);
    });

    it("should mark the end when the whole post fits on screen", () => {
      screenHeight = POST_HEIGHT;

      renderReadingLine();

      expect(getCurrentSections()).toEqual(["End"]);
    });

    it("should mark the section the reader picked", () => {
      renderReadingLine();

      fireEvent.click(getSectionLink("Problem"));
      scrollPostTo(END_OF_POST);

      expect(getCurrentSections()).toEqual(["Problem"]);
    });

    it("should mark a picked section that only just reaches the top", () => {
      headingTops = { problem: END_OF_POST + 70, fix: 3700 };
      renderReadingLine();

      fireEvent.click(getSectionLink("Problem"));
      scrollPostTo(END_OF_POST - 30);

      expect(getCurrentSections()).toEqual(["Problem"]);
    });

    it("should mark a section picked from further down the page", () => {
      headingTops = { problem: END_OF_POST + 70, fix: 3700 };
      renderReadingLine();
      scrollPostTo(END_OF_POST);

      fireEvent.click(getSectionLink("Problem"));
      scrollPostTo(END_OF_POST - 30);

      expect(getCurrentSections()).toEqual(["Problem"]);
    });

    it("should mark the section in the address when the post opens there", () => {
      history.replaceState(null, "", "#problem");
      window.scrollY = END_OF_POST;

      renderReadingLine();

      expect(getCurrentSections()).toEqual(["Problem"]);
    });

    it("should mark a section picked while the page is still scrolling up", () => {
      renderReadingLine();
      scrollPostTo(1000);

      fireEvent.click(getSectionLink("Problem"));
      scrollPostTo(990);
      scrollPostTo(END_OF_POST);

      expect(getCurrentSections()).toEqual(["Problem"]);
    });

    it("should follow the reader on the way to a picked section", () => {
      renderReadingLine();

      fireEvent.click(getSectionLink("Fix"));
      scrollPostTo(1000);

      expect(getCurrentSections()).toEqual(["Start"]);
    });

    it("should forget the picked section when the reader scrolls back", () => {
      renderReadingLine();
      fireEvent.click(getSectionLink("Problem"));
      scrollPostTo(END_OF_POST);

      scrollPostTo(1000);
      scrollPostTo(END_OF_POST);

      expect(getCurrentSections()).toEqual(["End"]);
    });
  });

  it("should not hold on to a picked section when the reader reads on", () => {
    renderReadingLine();

    fireEvent.click(getSectionLink("Problem"));
    scrollPostTo(END_OF_POST);

    expect(getCurrentSections()).toEqual(["End"]);
  });

  describe("when the next heading is already in view below a picked section", () => {
    const PROBLEM_AT_REST = 900;

    beforeEach(() => {
      headingTops = CLOSE_HEADING_TOPS;
    });

    it("should mark the picked section", () => {
      renderReadingLine();

      fireEvent.click(getSectionLink("Problem"));
      scrollPostTo(PROBLEM_AT_REST);

      expect(getCurrentSections()).toEqual(["Problem"]);
    });

    it("should mark the next section once the reader reads on", () => {
      renderReadingLine();

      fireEvent.click(getSectionLink("Problem"));
      scrollPostTo(PROBLEM_AT_REST);
      scrollPostTo(PROBLEM_AT_REST + 60);

      expect(getCurrentSections()).toEqual(["Fix"]);
    });
  });

  describe("when a long section has subheadings", () => {
    it("should list them under their section", () => {
      renderReadingLine(SECTIONS_WITH_SUBHEADINGS);

      const section = getSectionLink("Problem").closest("li") as HTMLElement;
      const subheadings = within(within(section).getByRole("list"));

      expect(
        subheadings.getAllByRole("link").map((link) => link.textContent)
      ).toEqual(["Cause", "Effect"]);
    });

    it("should size each subheading by its words", () => {
      renderReadingLine(SECTIONS_WITH_SUBHEADINGS);

      expect(getNodes().map((node) => node.style.flexGrow)).toEqual([
        "230",
        "115",
        "230",
        "115",
        "230",
        "0",
      ]);
    });

    it("should mark the subheading being read and its section as current", () => {
      renderReadingLine(SECTIONS_WITH_SUBHEADINGS);

      scrollPostTo(1500);

      expect(getCurrentSections()).toEqual(["Problem", "Cause"]);
    });

    it("should name the subheading being read beside the minutes left", () => {
      renderReadingLine(SECTIONS_WITH_SUBHEADINGS);

      scrollPostTo(1500);

      expect(screen.getByRole("paragraph")).toHaveTextContent(
        /^Cause\s*2 min left$/
      );
    });

    it("should go to a subheading when the reader picks it", () => {
      renderReadingLine(SECTIONS_WITH_SUBHEADINGS);

      fireEvent.click(getSectionLink("Effect"));

      expect(
        screen.getByRole("heading", { name: "Effect heading" })
      ).toHaveFocus();
    });
  });
});
