import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { RelatedPosts } from "./related-posts";

const posts = [
  { slug: "first-post", title: "First Post" },
  { slug: "second-post", title: "Second Post" },
];

describe("RelatedPosts", () => {
  it("should link to each related post by its title", () => {
    render(<RelatedPosts posts={posts} topic="uncategorized" />);

    const links = screen
      .getAllByRole("link")
      .map((link) => [link.textContent, link.getAttribute("href")]);

    expect(links).toEqual([
      ["First Post", "/posts/first-post"],
      ["Second Post", "/posts/second-post"],
    ]);
  });

  it("should name the list for screen readers", () => {
    render(<RelatedPosts posts={posts} topic="uncategorized" />);

    expect(
      screen.getByRole("navigation", { name: "Related posts" })
    ).toBeDefined();
  });

  it("should show nothing when there are no related posts and no topic page", () => {
    const { container } = render(
      <RelatedPosts posts={[]} topic="uncategorized" />
    );

    expect(container.innerHTML).toBe("");
  });

  it("should end with a link to the topic of the post", () => {
    render(<RelatedPosts posts={posts} topic="manage" />);

    const lastLink = screen.getAllByRole("link").at(-1);

    expect(lastLink).toHaveTextContent("All posts in Engineering Management");
    expect(lastLink).toHaveAttribute("href", "/blog/manage");
  });

  it("should still link to the topic when there are no related posts", () => {
    render(<RelatedPosts posts={[]} topic="manage" />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/blog/manage");
  });
});
