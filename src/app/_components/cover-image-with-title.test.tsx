import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { CoverPartKind } from "@/interfaces/post";
import { POST_DRAWINGS } from "@/lib/postDrawings";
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

function getPaths(container: HTMLElement, selector: string) {
  return Array.from(container.querySelectorAll(selector), (path) =>
    path.getAttribute("d")
  );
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
    cover: [
      ["shape", "M1 1Z"],
      ["line", "M20 30L80 60"],
      ["accent", "M140 20Z"],
    ],
  } satisfies React.ComponentProps<typeof CoverImageWithTitle>;

  function renderPart(kind: CoverPartKind, topic = "engineer") {
    const { container } = render(
      <CoverImageWithTitle
        {...defaultProps}
        topic={topic}
        cover={[[kind, "M1 2L3 4"]]}
      />
    );
    return container.querySelector("path");
  }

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

  it("should draw every part of the cover from back to front", () => {
    const { container } = render(<CoverImageWithTitle {...defaultProps} />);

    expect(getPaths(container, "path")).toEqual([
      "M1 1Z",
      "M20 30L80 60",
      "M140 20Z",
    ]);
  });

  it.each([...POST_DRAWINGS])(
    "should not hide the redrawn lines of %s behind the same outline",
    (_, cover) => {
      const { container } = render(
        <CoverImageWithTitle {...defaultProps} cover={cover} />
      );

      const outlines = getPaths(
        container,
        "path:not([pathLength], .stroke-none)"
      );
      const hiddenLines = getPaths(container, "path[pathLength]").filter(
        (line) => outlines.includes(line)
      );
      expect(hiddenLines).toEqual([]);
    }
  );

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
    ["engineer", "highlight"],
    ["lead", "primary"],
    ["manage", "emphasis"],
    ["think", "accent-1"],
  ])(
    "should give the accent a colour that stands out on the cover for %s",
    (topic, color) => {
      expect(renderPart("accent", topic)).toHaveClass(`fill-${color}`);
      expect(renderPart("accentLine", topic)).toHaveClass(`stroke-${color}`);
    }
  );

  it.each([
    ["engineer", "stroke-accent-3"],
    ["lead", "stroke-accent-1"],
    ["manage", "stroke-accent-1"],
    ["think", "stroke-accent-3"],
  ])(
    "should give a tick a colour that shows on the accent for %s",
    (topic, color) => {
      expect(renderPart("tick", topic)).toHaveClass(color);
    }
  );

  it.each(["engineer", "lead", "manage", "think"])(
    "should fill a shape with the colour of the cover for %s",
    (topic) => {
      expect(renderPart("shape", topic)).toHaveClass(`fill-topic-${topic}`);
    }
  );

  it("should use the main colour for a topic without its own", () => {
    render(<CoverImageWithTitle {...defaultProps} topic="cooking" />);

    expect(screen.getByRole("link")).toHaveClass("bg-primary");
  });

  it.each<CoverPartKind>(["shape", "solid", "accent", "dash"])(
    "should keep still what is not a line: %s",
    (kind) => {
      expect(renderPart(kind)).not.toHaveClass(
        "motion-safe:group-hover:animate-connect-dots"
      );
    }
  );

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
