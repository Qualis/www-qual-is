import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MorePosts } from "./more-posts";
import { PostSummary } from "@/interfaces/post";

vi.mock("./post-preview", () => ({
  PostPreview: ({
    post,
    canSlide,
  }: {
    post: PostSummary;
    canSlide: boolean;
  }) => (
    <div data-testid="post-preview" data-can-slide={canSlide}>
      {post.title}
    </div>
  ),
}));

describe("MorePosts", () => {
  const mockPosts: PostSummary[] = [
    {
      slug: "post-1",
      title: "First Post",
      date: "2024-01-01",
      excerpt: "First excerpt",
      minutes: 3,
      cover: { dots: [], backgroundDots: [] },
      topic: "tech",
    },
    {
      slug: "post-2",
      title: "Second Post",
      date: "2024-01-02",
      excerpt: "Second excerpt",
      minutes: 3,
      cover: { dots: [], backgroundDots: [] },
      topic: "science",
    },
  ];

  it("should render the heading", () => {
    render(<MorePosts posts={mockPosts} />);
    expect(screen.getByText("More Musings")).toBeInTheDocument();
  });

  it("should render heading as h2", () => {
    render(<MorePosts posts={mockPosts} />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveTextContent("More Musings");
  });

  it("should render all posts", () => {
    render(<MorePosts posts={mockPosts} />);
    const previews = screen.getAllByTestId("post-preview");
    expect(previews).toHaveLength(2);
  });

  it("should render post titles", () => {
    render(<MorePosts posts={mockPosts} />);
    expect(screen.getByText("First Post")).toBeInTheDocument();
    expect(screen.getByText("Second Post")).toBeInTheDocument();
  });

  it("should render in a section element", () => {
    const { container } = render(<MorePosts posts={mockPosts} />);
    expect(container.querySelector("section")).toBeInTheDocument();
  });

  it("should use grid layout", () => {
    const { container } = render(<MorePosts posts={mockPosts} />);
    const grid = container.querySelector(".grid");
    expect(grid).toBeInTheDocument();
    expect(grid).toHaveClass("grid-cols-1", "md:grid-cols-2");
  });

  it("should render with empty posts array", () => {
    render(<MorePosts posts={[]} />);
    expect(screen.getByText("More Musings")).toBeInTheDocument();
    expect(screen.queryAllByTestId("post-preview")).toHaveLength(0);
  });

  it("should let only the first four posts slide", () => {
    const manyPosts = mockPosts.flatMap((post) =>
      ["a", "b", "c"].map((copy) => ({ ...post, slug: `${post.slug}-${copy}` }))
    );
    render(<MorePosts posts={manyPosts} />);
    expect(
      screen
        .getAllByTestId("post-preview")
        .map((preview) => preview.dataset.canSlide)
    ).toEqual(["true", "true", "true", "true", "false", "false"]);
  });

  it("should slide the heading along with the posts", () => {
    render(<MorePosts posts={mockPosts} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass(
      "[view-transition-name:more-posts]"
    );
  });
});
