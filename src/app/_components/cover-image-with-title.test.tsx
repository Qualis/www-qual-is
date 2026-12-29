import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import CoverImageWithTitle from "./cover-image-with-title";

vi.mock("next/link", () => ({
  default: (props: React.ComponentProps<"a">) => <a {...props} />,
}));

class ControllableIntersectionObserver {
  static latest: ControllableIntersectionObserver;

  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(
    private readonly notify: (
      entries: readonly Pick<IntersectionObserverEntry, "intersectionRatio">[]
    ) => void
  ) {
    ControllableIntersectionObserver.latest = this;
  }

  report(intersectionRatio: number) {
    act(() => this.notify([{ intersectionRatio }]));
  }
}

function scrollDrawingTo(visibleRatio: number) {
  ControllableIntersectionObserver.latest.report(visibleRatio);
}

function getLine(container: HTMLElement) {
  return container.querySelector("path[pathLength='1']");
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", ControllableIntersectionObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CoverImageWithTitle", () => {
  const defaultProps = {
    slug: "test-post",
    title: "Test Post Title",
    topic: "engineer",
    cover: {
      dots: [
        [20, 30],
        [80, 60],
        [140.5, 20],
      ],
      backgroundDots: [
        [5, 6],
        [7, 8],
      ],
    } as const,
  };

  it("should link to the post", () => {
    render(<CoverImageWithTitle {...defaultProps} />);

    expect(
      screen.getByRole("link", { name: "Test Post Title" })
    ).toHaveAttribute("href", "/posts/test-post");
  });

  it("should show the title as a heading", () => {
    render(<CoverImageWithTitle {...defaultProps} />);

    expect(
      screen.getByRole("heading", { level: 3, name: "Test Post Title" })
    ).toBeInTheDocument();
  });

  it("should connect the dots in order", () => {
    const { container } = render(<CoverImageWithTitle {...defaultProps} />);

    expect(
      container.querySelector("path[pathLength='1']")?.getAttribute("d")
    ).toBe("M20 30L80 60L140.5 20");
  });

  it("should highlight the last dot", () => {
    const { container } = render(<CoverImageWithTitle {...defaultProps} />);

    expect(container.querySelector(".stroke-highlight")).toHaveAttribute(
      "d",
      "M140.5 20h0"
    );
  });

  it("should draw every dot along the line", () => {
    const { container } = render(<CoverImageWithTitle {...defaultProps} />);

    expect(
      container.querySelector("path[d='M20 30h0M80 60h0M140.5 20h0']")
    ).toBeInTheDocument();
  });

  it("should draw the background dots", () => {
    const { container } = render(<CoverImageWithTitle {...defaultProps} />);

    expect(
      container.querySelector("path[d='M5 6h0M7 8h0']")
    ).toBeInTheDocument();
  });

  it("should hide the drawing from screen readers", () => {
    const { container } = render(<CoverImageWithTitle {...defaultProps} />);

    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
  });

  it.each(["engineer", "lead", "manage", "think"])(
    "should use the colour of the topic for %s",
    (topic) => {
      render(<CoverImageWithTitle {...defaultProps} topic={topic} />);

      expect(screen.getByRole("link")).toHaveClass(`bg-topic-${topic}`);
    }
  );

  it.each([
    ["engineer", "text-accent-1"],
    ["lead", "text-accent-3"],
    ["manage", "text-accent-3"],
    ["think", "text-accent-3"],
  ])(
    "should give the title a colour that is easy to read on the cover for %s",
    (topic, textColor) => {
      render(<CoverImageWithTitle {...defaultProps} topic={topic} />);

      expect(screen.getByRole("link")).toHaveClass(textColor);
    }
  );

  it.each([
    ["engineer", "stroke-highlight"],
    ["lead", "stroke-accent-1"],
    ["manage", "stroke-emphasis"],
    ["think", "stroke-accent-1"],
  ])(
    "should give the last dot a colour that stands out on the cover for %s",
    (topic, lastDotColor) => {
      const { container } = render(
        <CoverImageWithTitle {...defaultProps} topic={topic} />
      );

      expect(container.querySelector("path[d='M140.5 20h0']")).toHaveClass(
        lastDotColor
      );
    }
  );

  it("should use the main colour for a topic without its own", () => {
    render(<CoverImageWithTitle {...defaultProps} topic="cooking" />);

    expect(screen.getByRole("link")).toHaveClass("bg-primary");
  });

  it("should give the dots round ends so that they show", () => {
    const { container } = render(<CoverImageWithTitle {...defaultProps} />);

    expect(
      Array.from(container.querySelectorAll("path[d$='h0']"), (dots) =>
        dots.getAttribute("stroke-linecap")
      )
    ).toEqual(["round", "round", "round"]);
  });

  it.each(["group-hover", "group-focus-visible"])(
    "should redraw the line on %s unless reduced motion is preferred",
    (state) => {
      const { container } = render(<CoverImageWithTitle {...defaultProps} />);

      expect(container.querySelector("path[pathLength='1']")).toHaveClass(
        `motion-safe:${state}:animate-connect-dots`
      );
      expect(screen.getByRole("link")).toHaveClass("group");
    }
  );

  it("should draw the line without waiting for scripts on a screen that cannot hover", () => {
    const { container } = render(<CoverImageWithTitle {...defaultProps} />);

    expect(getLine(container)).toHaveClass(
      "motion-safe:hoverless:animate-connect-dots"
    );
  });

  it("should watch the drawing rather than the title below it", () => {
    const { container } = render(<CoverImageWithTitle {...defaultProps} />);

    expect(
      ControllableIntersectionObserver.latest.observe
    ).toHaveBeenCalledWith(container.querySelector("svg"));
  });

  it.each([0, 0.29])(
    "should hold the line on a screen that cannot hover while %s of the drawing is in view",
    (visibleRatio) => {
      const { container } = render(<CoverImageWithTitle {...defaultProps} />);

      scrollDrawingTo(visibleRatio);

      expect(getLine(container)).toHaveClass("motion-safe:hoverless:invisible");
      expect(getLine(container)).not.toHaveClass(
        "motion-safe:hoverless:animate-connect-dots"
      );
    }
  );

  it("should draw a line that was held when the drawing is scrolled into view", () => {
    const { container } = render(<CoverImageWithTitle {...defaultProps} />);

    scrollDrawingTo(0);
    scrollDrawingTo(0.3);

    expect(getLine(container)).toHaveClass(
      "motion-safe:hoverless:animate-connect-dots"
    );
    expect(getLine(container)).not.toHaveClass(
      "motion-safe:hoverless:invisible"
    );
  });

  it("should show the eyes only while the cover is hovered", () => {
    render(<CoverImageWithTitle {...defaultProps} />);

    expect(screen.getByText("👀")).toHaveClass(
      "opacity-0",
      "group-hover:opacity-100"
    );
  });

  it("should lift the cover while it is hovered", () => {
    render(<CoverImageWithTitle {...defaultProps} />);

    expect(screen.getByRole("link")).toHaveClass(
      "hover:scale-[1.02]",
      "hover:shadow-xl"
    );
  });
});
