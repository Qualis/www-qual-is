import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { HeroPost } from "./hero-post";
import { PostSummary } from "@/interfaces/post";

vi.mock("./date-formatter", () => ({
  default: ({ dateString }: { dateString: string }) => (
    <span>{dateString}</span>
  ),
}));

vi.mock("./cover-image-with-title", () => ({
  default: ({ title }: { title: string }) => <div>{title}</div>,
}));

describe("HeroPost", () => {
  const post: PostSummary = {
    title: "Test Post Title",
    date: "2024-01-01",
    excerpt: "This is a test excerpt",
    slug: "test-post",
    topic: "technology",
    minutes: 7,
    cover: { dots: [], backgroundDots: [] },
  };

  it("should render the post title", () => {
    render(<HeroPost post={post} />);
    expect(screen.getByText("Test Post Title")).toBeInTheDocument();
  });

  it("should render the excerpt", () => {
    render(<HeroPost post={post} />);
    expect(screen.getByText("This is a test excerpt")).toBeInTheDocument();
  });

  it("should render the date", () => {
    render(<HeroPost post={post} />);
    expect(screen.getByText("2024-01-01")).toBeInTheDocument();
  });

  it("should render the topic", () => {
    render(<HeroPost post={post} />);
    expect(screen.getByText("technology")).toBeInTheDocument();
  });

  it("should capitalize and style the topic", () => {
    render(<HeroPost post={post} />);
    const topic = screen.getByText("technology");
    expect(topic).toHaveClass(
      "capitalize",
      "text-primary",
      "dark:text-primary-dark",
      "font-bold"
    );
  });

  it("should render in a section element", () => {
    const { container } = render(<HeroPost post={post} />);
    expect(container.querySelector("section")).toBeInTheDocument();
  });

  it("should apply correct classes to excerpt", () => {
    render(<HeroPost post={post} />);
    const excerpt = screen.getByText("This is a test excerpt");
    expect(excerpt).toHaveClass("text-lg", "leading-relaxed", "mb-4");
  });

  it("should say how long the post takes to read", () => {
    render(<HeroPost post={post} />);
    expect(screen.getByText("7 min read")).toBeInTheDocument();
  });

  it("should be able to slide to a new place", () => {
    const { container } = render(<HeroPost post={post} />);
    expect(container.querySelector("section > div")).toHaveStyle({
      viewTransitionName: "post-test-post",
    });
  });
});
