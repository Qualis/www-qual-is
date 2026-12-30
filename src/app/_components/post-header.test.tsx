import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CoverPartKind } from "@/interfaces/post";
import { PostHeader } from "./post-header";

vi.mock("./date-formatter", () => ({
  default: ({ dateString }: { dateString: string }) => (
    <span>{dateString}</span>
  ),
}));

describe("PostHeader", () => {
  const defaultProps: React.ComponentProps<typeof PostHeader> = {
    title: "Test Title",
    topic: "think",
    cover: [
      ["shape", "M1 1Z"],
      ["line", "M20 30L80 60"],
    ],
  };

  function renderPart(kind: CoverPartKind) {
    const { container } = render(
      <PostHeader {...defaultProps} cover={[[kind, "M1 2L3 4"]]} />
    );
    return container.querySelector("path");
  }

  it("should show the title as the main heading", () => {
    render(<PostHeader {...defaultProps} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Test Title" })
    ).toBeInTheDocument();
  });

  it("should render the date when provided", () => {
    render(<PostHeader {...defaultProps} date="2024-01-01" />);

    expect(screen.getByText("Published on")).toBeInTheDocument();
    expect(screen.getByText("2024-01-01")).toBeInTheDocument();
  });

  it("should not render date section when date is not provided", () => {
    render(<PostHeader {...defaultProps} />);

    expect(screen.queryByText("Published on")).not.toBeInTheDocument();
  });

  it("should write the author and date small and in the darkest blue", () => {
    render(<PostHeader {...defaultProps} date="2024-01-01" />);

    expect(screen.getByText("Published on").parentElement).toHaveClass(
      "text-sm",
      "text-accent-3"
    );
  });

  it("should link the site author's full name to the about page", () => {
    render(<PostHeader {...defaultProps} authorName="SVO" />);

    expect(
      screen.getByRole("link", { name: "Sean Van Osselaer (SVO)" })
    ).toHaveAttribute("href", "/about");
  });

  it("should name a guest author without a link", () => {
    render(<PostHeader {...defaultProps} authorName="Guest Writer" />);

    expect(screen.getByText("By Guest Writer")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("should not render a byline when the author is not provided", () => {
    render(<PostHeader {...defaultProps} />);

    expect(screen.queryByText(/^By/)).not.toBeInTheDocument();
  });

  it("should label the post with its topic in the colour of the topic", () => {
    render(<PostHeader {...defaultProps} />);

    expect(screen.getByText("think")).toHaveClass(
      "bg-[var(--topic)]",
      "text-[var(--on-topic)]"
    );
  });

  it("should show the drawing of the post", () => {
    const { container } = render(<PostHeader {...defaultProps} />);

    expect(
      Array.from(container.querySelectorAll("path"), (path) =>
        path.getAttribute("d")
      )
    ).toEqual(["M1 1Z", "M20 30L80 60"]);
  });

  it("should hide the drawing from screen readers", () => {
    const { container } = render(<PostHeader {...defaultProps} />);

    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
  });

  it("should draw the lines once unless reduced motion is preferred", () => {
    expect(renderPart("line")).toHaveClass("motion-safe:animate-connect-dots");
  });

  it("should fill a shape with the colour of the banner", () => {
    expect(renderPart("shape")).toHaveClass(
      "fill-quiet",
      "dark:fill-quiet-dark"
    );
  });

  it("should give the accent the colour of the topic", () => {
    expect(renderPart("accent")).toHaveClass("fill-[var(--topic-mark)]");
  });
});
