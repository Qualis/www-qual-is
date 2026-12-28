import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CoverImageWithTitle from "./cover-image-with-title";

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
