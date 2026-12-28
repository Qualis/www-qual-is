import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TopicPage, { generateMetadata, generateStaticParams } from "./page";
import { getPostsByTopic } from "@/app/lib/api";
import { findTopic } from "@/lib/topics";

vi.mock("@/app/lib/api", () => {
  const buildPost = (slug: string, title: string) => ({
    slug,
    title,
    date: "2026-01-15",
    excerpt: `About ${title}`,
    author: { name: "SVO", picture: "/assets/blog/authors/svo.png" },
    coverImage: "/assets/blog/categories/lead.png",
    topic: "lead",
    ogImage: { url: "/assets/blog/categories/lead.png" },
    content: "Content here",
  });
  return {
    getAllTopics: vi.fn(() => ["engineer", "lead"]),
    getPostsByTopic: vi.fn(() => [
      buildPost("first-post", "First Post"),
      buildPost("second-post", "Second Post"),
    ]),
  };
});

const lead = findTopic("lead");
const paramsFor = (topic: string) => ({ params: Promise.resolve({ topic }) });

describe("Topic page", () => {
  it("should introduce the topic", async () => {
    const html = renderToStaticMarkup(await TopicPage(paramsFor("lead")));

    expect(html).toContain(`${lead?.heading}</h1>`);
    expect(html).toContain(lead?.description);
  });

  it("should link to every post of the topic", async () => {
    const html = renderToStaticMarkup(await TopicPage(paramsFor("lead")));

    expect(html).toContain('href="/posts/first-post"');
    expect(html).toContain('href="/posts/second-post"');
  });

  it("should not be found when the topic is unknown", async () => {
    await expect(TopicPage(paramsFor("cooking"))).rejects.toThrow(
      /NEXT_HTTP_ERROR_FALLBACK;404/
    );
  });

  it("should not be found when the topic has no posts", async () => {
    vi.mocked(getPostsByTopic).mockReturnValueOnce([]);

    await expect(TopicPage(paramsFor("lead"))).rejects.toThrow(
      /NEXT_HTTP_ERROR_FALLBACK;404/
    );
  });

  it("should be built for every topic that has posts", () => {
    expect(generateStaticParams()).toEqual([
      { topic: "engineer" },
      { topic: "lead" },
    ]);
  });
});

describe("Topic page metadata", () => {
  it("should name the topic page as its own canonical URL", async () => {
    const metadata = await generateMetadata(paramsFor("lead"));

    expect(metadata.alternates?.canonical).toBe(
      "https://www.qual.is/blog/lead"
    );
  });

  it("should use the topic's title and description", async () => {
    const metadata = await generateMetadata(paramsFor("lead"));

    const expected = { title: lead?.title, description: lead?.description };
    expect(metadata).toMatchObject(expected);
    expect(metadata.openGraph).toMatchObject(expected);
  });

  it("should share the site name and image when a link is posted", async () => {
    const metadata = await generateMetadata(paramsFor("lead"));

    expect(metadata.openGraph).toMatchObject({
      siteName: "qual.is",
      images: ["https://www.qual.is/assets/open-graph-large.png"],
    });
  });

  it("should not be found when the topic is unknown", async () => {
    await expect(generateMetadata(paramsFor("cooking"))).rejects.toThrow(
      /NEXT_HTTP_ERROR_FALLBACK;404/
    );
  });
});
