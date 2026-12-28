import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { RelatedPosts } from "./related-posts";

const posts = [
  { slug: "first-post", title: "First Post" },
  { slug: "second-post", title: "Second Post" },
];

describe("RelatedPosts", () => {
  it("should link to each related post by its title", () => {
    render(<RelatedPosts posts={posts} />);

    const links = screen
      .getAllByRole("link")
      .map((link) => [link.textContent, link.getAttribute("href")]);

    expect(links).toEqual([
      ["First Post", "/posts/first-post"],
      ["Second Post", "/posts/second-post"],
    ]);
  });

  it("should name the list for screen readers", () => {
    render(<RelatedPosts posts={posts} />);

    expect(
      screen.getByRole("navigation", { name: "Related posts" })
    ).toBeDefined();
  });

  it("should show nothing when there are no related posts", () => {
    const { container } = render(<RelatedPosts posts={[]} />);

    expect(container.innerHTML).toBe("");
  });
});
