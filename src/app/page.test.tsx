import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Index, { metadata } from "./page";

vi.mock("@/app/lib/api", () => ({
  getAllPosts: vi.fn(() =>
    ["newest", "second", "third", "fourth"].map((slug) => ({
      slug,
      title: `The ${slug} post`,
      date: "2026-01-15",
      excerpt: "An excerpt",
      topic: "lead",
      content: "Content here",
    }))
  ),
}));

describe("Home page", () => {
  it("should link to the three most recent posts", async () => {
    render(await Index());

    const linkedPosts = screen
      .getAllByRole("link", { name: /^The .+ post$/ })
      .map((link) => link.getAttribute("href"));
    expect(linkedPosts).toEqual([
      "/posts/newest",
      "/posts/second",
      "/posts/third",
    ]);
  });
});

describe("Home page metadata", () => {
  it("should name the homepage as its canonical URL", () => {
    expect(metadata.alternates?.canonical).toBe("https://www.qual.is");
  });
});
