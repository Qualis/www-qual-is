import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Post, { generateMetadata } from "./page";
import { buildBlogPosting } from "@/lib/structuredData";

const { mockPost } = vi.hoisted(() => ({
  mockPost: {
    slug: "test-post",
    title: "Test Post",
    date: "2026-01-15",
    excerpt: "Test excerpt",
    author: { name: "SVO", picture: "/assets/blog/authors/svo.png" },
    coverImage: "/assets/blog/categories/think.png",
    topic: "think",
    ogImage: { url: "/assets/blog/categories/think.png" },
    content: "Content here",
  },
}));

vi.mock("@/app/lib/api", () => ({
  getPostBySlug: vi.fn(() => mockPost),
  getAllPosts: vi.fn(() => [mockPost]),
  getPostNavigation: vi.fn(() => ({ previous: null, next: null })),
}));

const params = Promise.resolve({ slug: "test-post" });

describe("Post page", () => {
  it("should include the post's structured data in the server HTML", async () => {
    const html = renderToStaticMarkup(await Post({ params }));

    expect(html).toContain(JSON.stringify(buildBlogPosting(mockPost)));
  });
});

describe("Post page metadata", () => {
  it("should use the post title without a tagline", async () => {
    const metadata = await generateMetadata({ params });

    expect(metadata.title).toBe("Test Post");
  });

  it("should share the post title without a tagline", async () => {
    const metadata = await generateMetadata({ params });

    expect(metadata.openGraph?.title).toBe("Test Post");
    expect(metadata.twitter?.title).toBe("Test Post");
  });

  it("should share the site name when a link to the post is posted", async () => {
    const metadata = await generateMetadata({ params });

    expect(metadata.openGraph).toMatchObject({
      siteName: "qual.is",
      locale: "en_US",
    });
  });
});
