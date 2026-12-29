import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LatestPosts } from "./latest-posts";
import { PostSummary } from "@/interfaces/post";

describe("LatestPosts", () => {
  const buildPost = (slug: string, title: string): PostSummary => ({
    slug,
    title,
    date: "2026-01-15",
    excerpt: `About ${title}`,
    minutes: 5,
    cover: {
      dots: [
        [10, 10],
        [20, 20],
      ],
      backgroundDots: [],
    },
    topic: "lead",
  });
  const posts = [
    buildPost("first-post", "First Post"),
    buildPost("second-post", "Second Post"),
  ];

  it("should name the section by its heading", () => {
    render(<LatestPosts posts={posts} />);

    expect(
      screen.getByRole("region", { name: "Latest Posts" })
    ).toContainElement(
      screen.getByRole("heading", { level: 2, name: "Latest Posts" })
    );
  });

  it("should link to every post it is given", () => {
    render(<LatestPosts posts={posts} />);

    expect(screen.getByRole("link", { name: "First Post" })).toHaveAttribute(
      "href",
      "/posts/first-post"
    );
    expect(screen.getByRole("link", { name: "Second Post" })).toHaveAttribute(
      "href",
      "/posts/second-post"
    );
  });

  it("should keep the posts out of the sliding animation", () => {
    const { container } = render(<LatestPosts posts={posts} />);

    expect(container.innerHTML).not.toContain("view-transition-name");
  });

  it("should link to the page with all posts", () => {
    render(<LatestPosts posts={posts} />);

    expect(screen.getByRole("link", { name: "All posts" })).toHaveAttribute(
      "href",
      "/blog"
    );
  });

  it("should set the posts on light blue", () => {
    render(<LatestPosts posts={posts} />);

    expect(screen.getByRole("region", { name: "Latest Posts" })).toHaveClass(
      "bg-accent-2"
    );
  });

  it("should turn light blue covers white so that they stand out", () => {
    render(<LatestPosts posts={posts} />);

    expect(screen.getByRole("region", { name: "Latest Posts" })).toHaveClass(
      "[&_.bg-topic-manage]:bg-accent-1"
    );
  });
});
