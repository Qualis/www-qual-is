import { describe, it, expect, vi } from "vitest";
import sitemap from "./sitemap";

vi.mock("@/app/lib/api", () => ({
  getAllPosts: vi.fn(() => [
    { slug: "newest-post", date: "2026-01-15" },
    { slug: "older-post", date: "2026-01-10" },
  ]),
  getAllTopics: vi.fn(() => ["lead"]),
  getPostsByTopic: vi.fn(() => [{ slug: "older-post", date: "2026-01-10" }]),
}));

const findEntry = (url: string) => sitemap().find((entry) => entry.url === url);

describe("sitemap", () => {
  it("should list the about page", () => {
    expect(findEntry("https://www.qual.is/about")).toBeDefined();
  });

  it("should date the blog page by its most recent post", () => {
    expect(findEntry("https://www.qual.is/blog")?.lastModified).toEqual(
      new Date("2026-01-15")
    );
  });

  it("should not list the svo page when it only redirects", () => {
    expect(findEntry("https://www.qual.is/svo")).toBeUndefined();
  });

  it("should list every post", () => {
    const postUrls = sitemap()
      .map((entry) => entry.url)
      .filter((url) => url.includes("/posts/"));

    expect(postUrls).toEqual([
      "https://www.qual.is/posts/newest-post",
      "https://www.qual.is/posts/older-post",
    ]);
  });

  it("should date each topic page by its own most recent post", () => {
    expect(findEntry("https://www.qual.is/blog/lead")?.lastModified).toEqual(
      new Date("2026-01-10")
    );
  });
});
