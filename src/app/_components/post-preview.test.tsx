import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PostPreview } from "./post-preview";
import { PostSummary } from "@/interfaces/post";

vi.mock("./date-formatter", () => ({
  default: ({ dateString }: { dateString: string }) => (
    <span>{dateString}</span>
  ),
}));

vi.mock("./cover-image-with-title", () => ({
  default: ({
    slug,
    title,
    topic,
  }: {
    slug: string;
    title: string;
    topic: string;
  }) => (
    <a href={slug} data-topic={topic}>
      {title}
    </a>
  ),
}));

describe("PostPreview", () => {
  const post: PostSummary = {
    title: "Preview Post Title",
    date: "2024-02-01",
    excerpt: "This is a preview excerpt",
    slug: "preview-post",
    topic: "science",
    minutes: 7,
    cover: { dots: [], backgroundDots: [] },
  };

  it("should render the post title", () => {
    render(<PostPreview post={post} canSlide />);
    expect(screen.getByText("Preview Post Title")).toBeInTheDocument();
  });

  it("should render the excerpt", () => {
    render(<PostPreview post={post} canSlide />);
    expect(screen.getByText("This is a preview excerpt")).toBeInTheDocument();
  });

  it("should render the date", () => {
    render(<PostPreview post={post} canSlide />);
    expect(screen.getByText("2024-02-01")).toBeInTheDocument();
  });

  it("should render the topic", () => {
    render(<PostPreview post={post} canSlide />);
    expect(screen.getByText("science")).toBeInTheDocument();
  });

  it("should have flex column layout", () => {
    const { container } = render(<PostPreview post={post} canSlide />);
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass("flex", "flex-col", "h-full");
  });

  it("should add the class it is given to its own", () => {
    const { container } = render(
      <PostPreview post={post} canSlide className="row-span-4" />
    );
    expect(container.firstChild).toHaveClass("flex", "row-span-4");
  });

  it("should style topic badge correctly", () => {
    render(<PostPreview post={post} canSlide />);
    const topic = screen.getByText("science");
    expect(topic).toHaveClass("capitalize", "font-bold");
  });

  it("should have flex-grow on content area", () => {
    const { container } = render(<PostPreview post={post} canSlide />);
    const contentArea = container.querySelector(".flex-grow");
    expect(contentArea).toBeInTheDocument();
  });

  it("should say how long the post takes to read", () => {
    render(<PostPreview post={post} canSlide />);
    expect(screen.getByText("7 min read")).toBeInTheDocument();
  });

  it("should have a name of its own when it can slide to a new place", () => {
    const { container } = render(<PostPreview post={post} canSlide />);
    expect(container.firstChild).toHaveStyle({
      viewTransitionName: "post-preview-post",
    });
  });

  it("should have no name when it stays out of the animation", () => {
    const { container } = render(<PostPreview post={post} canSlide={false} />);
    expect(container.firstChild).not.toHaveStyle({
      viewTransitionName: "post-preview-post",
    });
  });

  it("should give the cover the link and topic of the post", () => {
    render(<PostPreview post={post} canSlide />);
    const cover = screen.getByRole("link", { name: "Preview Post Title" });
    expect(cover).toHaveAttribute("href", "preview-post");
    expect(cover).toHaveAttribute("data-topic", "science");
  });

  it("should link the topic to its page when the topic is known", () => {
    render(<PostPreview post={{ ...post, topic: "lead" }} canSlide />);

    expect(screen.getByRole("link", { name: "lead" })).toHaveAttribute(
      "href",
      "/blog/lead"
    );
  });

  it("should not link the topic when it has no page", () => {
    render(<PostPreview post={post} canSlide />);

    expect(screen.queryByRole("link", { name: "science" })).toBeNull();
  });
});
