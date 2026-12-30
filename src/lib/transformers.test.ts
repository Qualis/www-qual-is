import { describe, it, expect } from "vitest";
import { getPostCover } from "./postCover";
import { parsePostData, summarizePost } from "./transformers";
import { Post } from "@/interfaces/post";

describe("parsePostData", () => {
  it("should auto-generate ogImage when topic and coverImage exist but ogImage does not", () => {
    const result = parsePostData(
      "test-post",
      {
        title: "Test",
        topic: "engineer",
        coverImage: "/custom/cover.png",
      },
      "Content"
    );

    expect(result.ogImage?.url).toBe("/assets/blog/categories/engineer.png");
  });

  it("should not modify images when both coverImage and ogImage exist", () => {
    const result = parsePostData(
      "test-post",
      {
        title: "Test",
        topic: "engineer",
        coverImage: "/custom/cover.png",
        ogImage: { url: "/custom/og.png" },
      },
      "Content"
    );

    expect(result.coverImage).toBe("/custom/cover.png");
    expect(result.ogImage?.url).toBe("/custom/og.png");
  });

  it("should set topic to 'uncategorized' when both topic and coverImage are missing", () => {
    const result = parsePostData("test-post", { title: "Test" }, "Content");

    expect(result.topic).toBe("uncategorized");
  });

  it("should set topic to 'uncategorized' when topic is missing and coverImage doesn't match pattern", () => {
    const result = parsePostData(
      "test-post",
      {
        title: "Test",
        coverImage: "/some/random/image.png",
      },
      "Content"
    );

    expect(result.topic).toBe("uncategorized");
  });
});

describe("summarizePost", () => {
  const post: Post = {
    slug: "a-post",
    title: "A Post",
    date: "2026-01-01",
    topic: "lead",
    excerpt: "About a post",
    coverImage: "/cover.png",
    ogImage: { url: "/og.png" },
    author: { name: "SVO", picture: "/svo.png" },
    content: `${"word ".repeat(400)}\n\n## Part\n\n${"word ".repeat(800)}`,
  };

  it("should keep what a card shows", async () => {
    expect(await summarizePost(post)).toMatchObject({
      slug: "a-post",
      title: "A Post",
      date: "2026-01-01",
      topic: "lead",
      excerpt: "About a post",
    });
  });

  it("should leave out the text of the post", async () => {
    expect(await summarizePost(post)).not.toHaveProperty("content");
  });

  it("should say how many minutes the post takes to read", async () => {
    expect((await summarizePost(post)).minutes).toBe(6);
  });

  it("should count the words under the subheadings of a long section", async () => {
    const words = "word ".repeat(600);
    const content = `## Part\n\n### One\n\n${words}\n\n### Two\n\n${words}`;

    expect((await summarizePost({ ...post, content })).minutes).toBe(6);
  });

  it("should draw a cover from the words of the whole post", async () => {
    expect((await summarizePost(post)).cover).toEqual(
      getPostCover("a-post", 1201)
    );
  });
});
