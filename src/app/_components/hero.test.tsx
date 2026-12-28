import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { Hero } from "./hero";

vi.mock("./modal/contact-modal", () => ({
  ContactModal: ({
    isOpen,
    onClose,
  }: {
    isOpen: boolean;
    onClose: () => void;
  }) => (
    <div data-testid="contact-modal" data-open={isOpen}>
      <button onClick={onClose}>Close Modal</button>
    </div>
  ),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

class ControllableIntersectionObserver {
  static latest: ControllableIntersectionObserver;

  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(
    private readonly notify: (
      entries: readonly Pick<IntersectionObserverEntry, "intersectionRatio">[]
    ) => void,
    readonly options: IntersectionObserverInit
  ) {
    ControllableIntersectionObserver.latest = this;
  }

  report(...ratios: number[]) {
    act(() =>
      this.notify(ratios.map((intersectionRatio) => ({ intersectionRatio })))
    );
  }
}

function scrollPictureTo(...visibleRatios: number[]) {
  ControllableIntersectionObserver.latest.report(...visibleRatios);
}

function getPicture(container: HTMLElement) {
  return container.querySelector("svg") as SVGSVGElement;
}

function getPanel(container: HTMLElement) {
  return container.querySelector(".bg-gradient-to-br") as HTMLDivElement;
}

function getStyleValues(elements: Iterable<Element>, property: string) {
  return Array.from(elements, (element) =>
    (element as SVGElement).style.getPropertyValue(property)
  );
}

function getLetterDots(container: HTMLElement) {
  return container.querySelectorAll(".hero-letter-dot");
}

function getScatteredDots(container: HTMLElement) {
  return Array.from(getLetterDots(container), (dot) => {
    const [offsetX = NaN] = getStyleValues([dot], "--settle-x").map(parseFloat);
    const [offsetY = NaN] = getStyleValues([dot], "--settle-y").map(parseFloat);
    return {
      x: Number(dot.getAttribute("cx")) + offsetX,
      y: Number(dot.getAttribute("cy")) + offsetY,
    };
  });
}

function getBackgroundDots(container: HTMLElement) {
  return container.querySelectorAll("svg circle:not(.hero-letter-dot)");
}

function getRadii(dots: Iterable<Element>) {
  return Array.from(dots, (dot) => Number(dot.getAttribute("r")));
}

function getLinks(container: HTMLElement) {
  return Array.from(container.querySelectorAll(".hero-pointer-links line"));
}

function getPointerLinks(container: HTMLElement) {
  return container.querySelector(".hero-pointer-links");
}

function getPointerDot(container: HTMLElement) {
  return container.querySelector(".hero-pointer-links circle");
}

function getLinkedPoints(container: HTMLElement) {
  return getLinks(container).map((link) => [
    Number(link.getAttribute("x2")),
    Number(link.getAttribute("y2")),
  ]);
}

function placePictureOnScreen(left: number, top: number, scale: number) {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    new DOMRect(left, top, 390 * scale, 310 * scale)
  );
}

function movePointerToDrawingPoint(
  container: HTMLElement,
  x: number,
  y: number
) {
  placePictureOnScreen(0, 0, 1);
  fireEvent.pointerMove(getPanel(container), {
    clientX: x + 35,
    clientY: y + 35,
  });
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", ControllableIntersectionObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Hero", () => {
  it("should render hero section", () => {
    const { container } = render(<Hero />);

    const section = container.querySelector("section");
    expect(section).toBeInTheDocument();
  });

  it("should render main heading", () => {
    render(<Hero />);

    expect(
      screen.getByText(/Connecting the Dots:/i, { exact: false })
    ).toBeInTheDocument();
    expect(screen.getByText(/Decoding Complexity/i)).toBeInTheDocument();
  });

  it("should introduce the author by name and role", () => {
    render(<Hero />);

    expect(
      screen.getByText(/^I'm Sean Van Osselaer, a fractional CTO\./)
    ).toBeInTheDocument();
  });

  it("should render 'Reach out' button", () => {
    render(<Hero />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    expect(reachOutButton).toBeInTheDocument();
  });

  it("should record hero 'Reach out' clicks as an analytics event", () => {
    render(<Hero />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    expect(reachOutButton).toHaveAttribute("data-umami-event", "Reach out");
    expect(reachOutButton).toHaveAttribute("data-umami-event-location", "Hero");
  });

  it("should render 'Services on offer' link", () => {
    render(<Hero />);

    const servicesLink = screen.getByText(/Services on offer/i);
    expect(servicesLink).toBeInTheDocument();
    expect(servicesLink.closest("a")).toHaveAttribute("href", "/#services");
  });

  it("should render ContactModal component", () => {
    render(<Hero />);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toBeInTheDocument();
  });

  it("should initialize ContactModal as closed", () => {
    render(<Hero />);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toHaveAttribute("data-open", "false");
  });

  it("should open ContactModal when 'Reach out' button is clicked", () => {
    render(<Hero />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    fireEvent.click(reachOutButton);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toHaveAttribute("data-open", "true");
  });

  it("should close ContactModal when close button is clicked", () => {
    render(<Hero />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    fireEvent.click(reachOutButton);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toHaveAttribute("data-open", "true");

    const closeButton = screen.getByText("Close Modal");
    fireEvent.click(closeButton);

    expect(contactModal).toHaveAttribute("data-open", "false");
  });

  it("should render SVG visualization", () => {
    const { container } = render(<Hero />);

    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
  });

  it("should mark SVG visualization as aria-hidden", () => {
    const { container } = render(<Hero />);

    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("should apply correct classes to section", () => {
    const { container } = render(<Hero />);

    const section = container.querySelector("section");
    expect(section).toHaveClass("py-20");
    expect(section).toHaveClass("lg:py-32");
  });

  it("should render heading with correct classes", () => {
    const { container } = render(<Hero />);

    const heading = container.querySelector("h1");
    expect(heading).toHaveClass("text-4xl");
    expect(heading).toHaveClass("md:text-5xl");
    expect(heading).toHaveClass("lg:text-6xl");
    expect(heading).toHaveClass("font-bold");
    expect(heading).toHaveClass("text-primary");
    expect(heading).toHaveClass("dark:text-primary-dark");
  });

  it("should render 'Reach out' button with correct classes", () => {
    render(<Hero />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    expect(reachOutButton).toHaveClass("bg-primary");
    expect(reachOutButton).toHaveClass("hover:bg-highlight");
    expect(reachOutButton).toHaveClass("text-white");
    expect(reachOutButton).toHaveClass("font-bold");
    expect(reachOutButton).toHaveClass("rounded-full");
  });

  it("should render 'Services on offer' link with correct classes", () => {
    render(<Hero />);

    const servicesLink = screen.getByText(/Services on offer/i).closest("a");
    expect(servicesLink).toHaveClass("border-2");
    expect(servicesLink).toHaveClass("border-primary");
    expect(servicesLink).toHaveClass("text-primary");
    expect(servicesLink).toHaveClass("dark:text-primary-dark");
    expect(servicesLink).toHaveClass("hover:bg-primary");
    expect(servicesLink).toHaveClass("rounded-full");
  });

  it("should render grid layout", () => {
    const { container } = render(<Hero />);

    const grid = container.querySelector(".grid");
    expect(grid).toBeInTheDocument();
    expect(grid).toHaveClass("lg:grid-cols-2");
    expect(grid).toHaveClass("gap-12");
  });

  it("should render gradient background for SVG", () => {
    const { container } = render(<Hero />);

    const gradientBg = container.querySelector(".bg-gradient-to-br");
    expect(gradientBg).toBeInTheDocument();
    expect(gradientBg).toHaveClass("rounded-2xl");
  });

  it("should render multiple SVG groups", () => {
    const { container } = render(<Hero />);

    const svgGroups = container.querySelectorAll("svg g");
    expect(svgGroups.length).toBeGreaterThan(0);
  });

  it("should render SVG paths", () => {
    const { container } = render(<Hero />);

    const paths = container.querySelectorAll("svg path");
    expect(paths.length).toBeGreaterThan(0);
  });

  it("should render SVG circles", () => {
    const { container } = render(<Hero />);

    const circles = container.querySelectorAll("svg circle");
    expect(circles.length).toBeGreaterThan(0);
  });

  it("should not render endlessly pulsing elements", () => {
    const { container } = render(<Hero />);

    expect(container.querySelector('[class*="pulse"]')).not.toBeInTheDocument();
  });

  it("should connect the dots of each letter with a single line", () => {
    const { container } = render(<Hero />);

    const lines = container.querySelectorAll(".hero-letter-line");
    expect(Array.from(lines, (line) => line.getAttribute("d"))).toEqual([
      "M100 60L80 60L60 60L40 80L50 100L70 100L90 100L110 120L100 140L80 140L60 140",
      "M130 60L140 80L150 100L160 120L170 140L180 120L190 100L200 80L210 60",
      "M240 60L260 60L280 60L300 80L300 100L300 120L280 140L260 140L240 140L220 120L220 100L220 80Z",
    ]);
  });

  it("should render every dot that spells SVO", () => {
    const { container } = render(<Hero />);

    expect(getLetterDots(container)).toHaveLength(32);
  });

  it("should scatter every letter dot inside the picture before it settles", () => {
    const { container } = render(<Hero />);

    const isInsidePicture = getScatteredDots(container).map(
      ({ x, y }) => x >= 0 && x <= 320 && y >= 0 && y <= 240
    );
    expect(isInsidePicture).toEqual(Array(32).fill(true));
  });

  it("should scatter the letter dots across every part of the picture", () => {
    const { container } = render(<Hero />);

    const occupiedParts = new Set(
      getScatteredDots(container).map(
        ({ x, y }) => `${Math.floor(x / 64)} ${Math.floor(y / 60)}`
      )
    );
    expect(occupiedParts.size).toBe(20);
  });

  it("should draw the letter dots larger than the background dots", () => {
    const { container } = render(<Hero />);

    const smallestLetterDot = Math.min(...getRadii(getLetterDots(container)));
    const largestBackgroundDot = Math.max(
      ...getRadii(getBackgroundDots(container))
    );
    expect(smallestLetterDot).toBeGreaterThan(largestBackgroundDot);
  });

  it("should surround the letters with a network of background dots", () => {
    const { container } = render(<Hero />);

    expect(getBackgroundDots(container)).toHaveLength(32);
  });

  it("should join the background dots with lines", () => {
    const { container } = render(<Hero />);

    const network = container.querySelector("svg path:not(.hero-letter-line)");
    expect(network?.getAttribute("d")?.match(/M/g)).toHaveLength(37);
  });

  it("should measure each letter line as one unit so that it can be drawn gradually", () => {
    const { container } = render(<Hero />);

    const lengths = Array.from(
      container.querySelectorAll(".hero-letter-line"),
      (line) => line.getAttribute("pathLength")
    );
    expect(lengths).toEqual(["1", "1", "1"]);
  });

  it("should settle the letter dots one after another", () => {
    const { container } = render(<Hero />);

    const delays = getStyleValues(getLetterDots(container), "--settle-at").map(
      parseFloat
    );
    const distinctAscendingDelays = [...new Set(delays)].sort((a, b) => a - b);
    expect(distinctAscendingDelays).toHaveLength(32);
    expect(delays).toEqual(distinctAscendingDelays);
  });

  it("should draw the letters one after another", () => {
    const { container } = render(<Hero />);

    const lines = container.querySelectorAll(".hero-letter-line");
    expect(getStyleValues(lines, "--connect-at")).toEqual([
      "1.1s",
      "1.5s",
      "1.9s",
    ]);
  });

  it("should light up each dot of an open letter as its line arrives", () => {
    const { container } = render(<Hero />);

    const dotsOfV = Array.from(getLetterDots(container)).slice(11, 20);
    expect(getStyleValues(dotsOfV, "--connect-at")).toEqual([
      "1.500s",
      "1.575s",
      "1.650s",
      "1.725s",
      "1.800s",
      "1.875s",
      "1.950s",
      "2.025s",
      "2.100s",
    ]);
  });

  it("should light up the last dot of a closed letter before its line returns", () => {
    const { container } = render(<Hero />);

    const lastDotOfO = Array.from(getLetterDots(container)).slice(-1);
    expect(getStyleValues(lastDotOfO, "--connect-at")).toEqual(["2.450s"]);
  });

  it("should play the intro without waiting for the picture to be measured", () => {
    const { container } = render(<Hero />);

    expect(getPicture(container)).not.toHaveClass("hero-intro-waiting");
  });

  it("should watch the picture's panel", () => {
    const { container } = render(<Hero />);

    expect(
      ControllableIntersectionObserver.latest.observe
    ).toHaveBeenCalledWith(getPanel(container));
  });

  it("should hold the intro while the picture is out of view", () => {
    const { container } = render(<Hero />);

    scrollPictureTo(0);

    expect(getPicture(container)).toHaveClass("hero-intro-waiting");
  });

  it("should hold the intro while only an edge of the picture is in view", () => {
    const { container } = render(<Hero />);

    scrollPictureTo(0.29);

    expect(getPicture(container)).toHaveClass("hero-intro-waiting");
  });

  it("should play the intro when the picture is scrolled into view", () => {
    const { container } = render(<Hero />);

    scrollPictureTo(0);
    scrollPictureTo(0.3);

    expect(getPicture(container)).not.toHaveClass("hero-intro-waiting");
  });

  it("should play the intro when a fast scroll passes the picture between reports", () => {
    const { container } = render(<Hero />);

    scrollPictureTo(0);
    scrollPictureTo(0.8, 0);

    expect(getPicture(container)).not.toHaveClass("hero-intro-waiting");
  });

  it("should ask to be told when enough of the picture is in view", () => {
    render(<Hero />);

    expect(ControllableIntersectionObserver.latest.options).toEqual({
      threshold: 0.3,
    });
  });

  it("should restart the intro from the beginning when it was held", () => {
    const { container } = render(<Hero />);
    const dotThatStartedOffScreen = getLetterDots(container).item(0);

    scrollPictureTo(0);

    expect(getLetterDots(container).item(0)).not.toBe(dotThatStartedOffScreen);
  });

  it("should leave the running intro alone when the picture starts in view", () => {
    const { container } = render(<Hero />);
    const dotThatStartedOnScreen = getLetterDots(container).item(0);

    scrollPictureTo(1);

    expect(getLetterDots(container).item(0)).toBe(dotThatStartedOnScreen);
  });

  it("should stop watching the picture once the intro has played", () => {
    render(<Hero />);

    scrollPictureTo(1);

    expect(
      ControllableIntersectionObserver.latest.disconnect
    ).toHaveBeenCalledTimes(1);
  });

  it("should stop watching the picture when the hero is removed", () => {
    const { unmount } = render(<Hero />);

    unmount();

    expect(
      ControllableIntersectionObserver.latest.disconnect
    ).toHaveBeenCalledTimes(1);
  });

  it("should not draw pointer links before the pointer arrives", () => {
    const { container } = render(<Hero />);

    expect(getPointerLinks(container)).not.toBeInTheDocument();
  });

  it("should draw a dot under the pointer wherever the picture is on screen", () => {
    const { container } = render(<Hero />);
    placePictureOnScreen(500, 200, 2);

    fireEvent.pointerMove(getPanel(container), {
      clientX: 500 + (160 + 35) * 2,
      clientY: 200 + (190 + 35) * 2,
    });

    expect(getPointerDot(container)).toHaveAttribute("cx", "160");
    expect(getPointerDot(container)).toHaveAttribute("cy", "190");
  });

  it("should draw a dot where a finger touches the picture", () => {
    const { container } = render(<Hero />);
    placePictureOnScreen(0, 0, 1);

    fireEvent.pointerDown(getPanel(container), { clientX: 85, clientY: 75 });

    expect(getPointerDot(container)).toHaveAttribute("cx", "50");
    expect(getPointerDot(container)).toHaveAttribute("cy", "40");
  });

  it("should link the pointer to its five nearest dots, nearest first", () => {
    const { container } = render(<Hero />);

    movePointerToDrawingPoint(container, 168, 142);

    expect(getLinkedPoints(container)).toEqual([
      [170, 140],
      [160, 120],
      [175, 165],
      [180, 120],
      [150, 100],
    ]);
  });

  it("should start every link at the pointer", () => {
    const { container } = render(<Hero />);

    movePointerToDrawingPoint(container, 168, 142);

    const starts = getLinks(container).map((link) => [
      Math.round(Number(link.getAttribute("x1"))),
      Math.round(Number(link.getAttribute("y1"))),
    ]);
    expect(starts).toEqual(Array(5).fill([168, 142]));
  });

  it("should not link the pointer to dots that are out of reach", () => {
    const { container } = render(<Hero />);

    movePointerToDrawingPoint(container, -35, 275);

    expect(getLinkedPoints(container)).toEqual([[12, 220]]);
  });

  it("should draw fainter links to more distant dots", () => {
    const { container } = render(<Hero />);

    movePointerToDrawingPoint(container, 168, 142);

    const strengths = getLinks(container).map((link) =>
      Number(link.getAttribute("stroke-opacity"))
    );
    const distinctFadingStrengths = [...new Set(strengths)].sort(
      (a, b) => b - a
    );
    expect(distinctFadingStrengths).toHaveLength(5);
    expect(strengths).toEqual(distinctFadingStrengths);
  });

  it("should show the links while the pointer is over the picture", () => {
    const { container } = render(<Hero />);

    movePointerToDrawingPoint(container, 160, 190);

    expect(getPointerLinks(container)).toHaveClass("opacity-100");
  });

  it("should fade the links out when the pointer leaves the picture", () => {
    const { container } = render(<Hero />);
    movePointerToDrawingPoint(container, 160, 190);

    fireEvent.pointerLeave(getPanel(container));

    expect(getPointerLinks(container)).toHaveClass("opacity-0");
  });

  it("should show the links at once where a finger touches the picture", () => {
    const { container } = render(<Hero />);

    fireEvent.pointerDown(getPanel(container));

    expect(getPointerLinks(container)).toHaveClass("hoverless:duration-0");
  });

  it("should leave the links for two seconds after a finger lifts", () => {
    const { container } = render(<Hero />);
    fireEvent.pointerDown(getPanel(container));

    fireEvent.pointerLeave(getPanel(container));

    expect(getPointerLinks(container)).toHaveClass("hoverless:delay-[2000ms]");
    expect(getPointerLinks(container)).not.toHaveClass("hoverless:duration-0");
  });

  it("should keep the links of a finger that lifted when the held intro starts", () => {
    const { container } = render(<Hero />);
    scrollPictureTo(0.2);
    fireEvent.pointerDown(getPanel(container));
    fireEvent.pointerLeave(getPanel(container));
    const linksOfLiftedFinger = getPointerLinks(container);

    scrollPictureTo(0.3);

    expect(linksOfLiftedFinger).toBeInTheDocument();
  });

  it("should keep the links in place while they fade out", () => {
    const { container } = render(<Hero />);
    movePointerToDrawingPoint(container, -35, 275);

    fireEvent.pointerLeave(getPanel(container));

    expect(getLinkedPoints(container)).toEqual([[12, 220]]);
  });

  it("should leave touch scrolling and zooming to the browser", () => {
    const { container } = render(<Hero />);

    expect(
      container.querySelector('[class*="touch-"]')
    ).not.toBeInTheDocument();
  });

  it("should not let the replaceable drawing intercept the pointer", () => {
    const { container } = render(<Hero />);

    expect(getPicture(container)).toHaveClass("pointer-events-none");
  });

  it("should render max-width container", () => {
    const { container } = render(<Hero />);

    const maxWidthContainer = container.querySelector(".max-w-7xl");
    expect(maxWidthContainer).toBeInTheDocument();
    expect(maxWidthContainer).toHaveClass("mx-auto");
  });

  it("should render button container with flex layout", () => {
    const { container } = render(<Hero />);

    const buttonContainer = container.querySelector(".flex.flex-col");
    expect(buttonContainer).toBeInTheDocument();
    expect(buttonContainer).toHaveClass("sm:flex-row");
    expect(buttonContainer).toHaveClass("gap-4");
  });

  it("should have correct heading text structure", () => {
    const { container } = render(<Hero />);

    const heading = container.querySelector("h1");
    expect(heading?.textContent).toContain("Connecting the Dots:");
    expect(heading?.textContent).toContain("Decoding Complexity");
    expect(heading?.textContent).toContain("with Code, People & Strategy");
  });

  it("should render accent span in heading", () => {
    const { container } = render(<Hero />);

    const accentSpan = container.querySelector("h1 .text-highlight");
    expect(accentSpan).toBeInTheDocument();
    expect(accentSpan).toHaveClass("dark:text-highlight-dark");
  });

  it("should render description paragraph with correct classes", () => {
    const { container } = render(<Hero />);

    const paragraph = container.querySelector("p");
    expect(paragraph).toHaveClass("text-xl");
    expect(paragraph).toHaveClass("md:text-2xl");
    expect(paragraph).toHaveClass("text-primary");
    expect(paragraph).toHaveClass("dark:text-primary-dark");
    expect(paragraph).toHaveClass("leading-relaxed");
  });
});
