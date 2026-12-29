import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Post, { generateMetadata } from "./page";
import { getPostBySlug } from "@/app/lib/api";
import { buildBlogPosting } from "@/lib/structuredData";
import { summarizePost } from "@/lib/transformers";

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
  getPostNavigation: vi.fn(() => ({
    previous: { slug: "older-read", title: "Older Read" },
    next: null,
  })),
  getRelatedPosts: vi.fn(() => [{ slug: "next-read", title: "Next Read" }]),
}));

const params = Promise.resolve({ slug: "test-post" });

describe("Post page", () => {
  it("should include the post's structured data in the server HTML", async () => {
    const html = renderToStaticMarkup(await Post({ params }));

    expect(html).toContain(JSON.stringify(buildBlogPosting(mockPost)));
  });
});

describe("Post page banner", () => {
  it("should show the same picture as the card of the post", async () => {
    const html = renderToStaticMarkup(await Post({ params }));
    const { cover } = await summarizePost(mockPost);

    expect(cover.filter(([, path]) => !html.includes(`d="${path}"`))).toEqual(
      []
    );
  });

  it("should take the colours of the topic", async () => {
    const html = renderToStaticMarkup(await Post({ params }));

    expect(html).toContain('<article data-topic="think"');
  });
});

describe("Post page authorship", () => {
  it("should show who wrote the post above and below it", async () => {
    const html = renderToStaticMarkup(await Post({ params }));
    const [aboveContent, belowContent] = html.split("Content here");

    expect(aboveContent).toContain("Sean Van Osselaer (SVO)</a>");
    expect(belowContent).toContain('aria-label="About the author"');
  });
});

describe("Post page summary", () => {
  it("should sum up the post before it starts", async () => {
    vi.mocked(getPostBySlug).mockReturnValueOnce({
      ...mockPost,
      inBrief: "The whole argument.",
    });

    const html = renderToStaticMarkup(await Post({ params }));
    const [aboveContent] = html.split("Content here");

    expect(aboveContent).toContain("The whole argument.</p>");
  });
});

describe("Post page update date", () => {
  const updatedPost = { ...mockPost, lastModified: "2026-02-01" };

  it("should show readers only the date the post was published", async () => {
    vi.mocked(getPostBySlug).mockReturnValueOnce(updatedPost);

    const html = renderToStaticMarkup(await Post({ params }));

    expect(html.match(/(Published|Updated) on/g)).toEqual(["Published on"]);
  });

  it("should tell link previews when the post was last updated", async () => {
    vi.mocked(getPostBySlug).mockReturnValueOnce(updatedPost);

    const metadata = await generateMetadata({ params });

    expect(metadata.openGraph).toMatchObject({ modifiedTime: "2026-02-01" });
  });

  it("should leave the update out of link previews when there is none", async () => {
    const metadata = await generateMetadata({ params });

    expect(metadata.openGraph).not.toHaveProperty("modifiedTime");
  });
});

describe("Post page related posts", () => {
  it("should link to related posts after the post", async () => {
    const html = renderToStaticMarkup(await Post({ params }));
    const [aboveContent, belowContent] = html.split("Content here");

    expect(aboveContent).not.toContain("/posts/next-read");
    expect(belowContent).toContain('href="/posts/next-read"');
  });
});

describe("Post page navigation", () => {
  it("should show the title of the previous post only below the post", async () => {
    const html = renderToStaticMarkup(await Post({ params }));
    const [aboveContent, belowContent] = html.split("Content here");

    expect(aboveContent).not.toContain(">Older Read<");
    expect(belowContent).toContain(">Older Read<");
  });

  it("should link to the topic of the post", async () => {
    const html = renderToStaticMarkup(await Post({ params }));

    expect(html).toContain('href="/blog/think"');
  });
});

describe("Post page search metadata", () => {
  const givePostSearchFields = () =>
    vi.mocked(getPostBySlug).mockReturnValueOnce({
      ...mockPost,
      searchTitle: "Short Title",
      searchDescription: "Short description",
    });

  it("should use the search title when the post has one", async () => {
    givePostSearchFields();

    const metadata = await generateMetadata({ params });

    expect(metadata.title).toBe("Short Title");
  });

  it("should use the search description when the post has one", async () => {
    givePostSearchFields();

    const metadata = await generateMetadata({ params });

    expect(metadata.description).toBe("Short description");
  });

  it("should use the excerpt when the post has no search description", async () => {
    const metadata = await generateMetadata({ params });

    expect(metadata.description).toBe("Test excerpt");
  });

  it("should share the original title and excerpt when the post has search fields", async () => {
    givePostSearchFields();

    const metadata = await generateMetadata({ params });

    const original = { title: "Test Post", description: "Test excerpt" };
    expect(metadata.openGraph).toMatchObject(original);
    expect(metadata.twitter).toMatchObject(original);
  });

  it("should show the original title on the page when the post has search fields", async () => {
    givePostSearchFields();

    const html = renderToStaticMarkup(await Post({ params }));

    expect(html).toContain("Test Post</h1>");
    expect(html).not.toContain("Short Title");
  });
});

describe("Post page metadata", () => {
  it("should name the site author in full", async () => {
    const metadata = await generateMetadata({ params });

    expect(metadata.authors).toEqual([
      { name: "Sean Van Osselaer", url: "https://www.qual.is/about" },
    ]);
  });

  it("should name a guest author without a page", async () => {
    vi.mocked(getPostBySlug).mockReturnValueOnce({
      ...mockPost,
      author: { ...mockPost.author, name: "Guest Writer" },
    });

    const metadata = await generateMetadata({ params });

    expect(metadata.authors).toEqual([{ name: "Guest Writer" }]);
  });

  it("should share the site author's full name", async () => {
    const metadata = await generateMetadata({ params });

    expect(metadata.openGraph).toMatchObject({
      authors: ["Sean Van Osselaer"],
    });
  });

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
