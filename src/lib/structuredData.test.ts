import { describe, it, expect } from "vitest";
import { buildBlogPosting, buildFaqPage } from "./structuredData";
import type { Post } from "@/interfaces/post";

const post: Post = {
  slug: "test-post",
  title: "Test Post",
  date: "2026-01-15",
  excerpt: "Test excerpt",
  author: { name: "SVO", picture: "/assets/blog/authors/svo.png" },
  coverImage: "/assets/blog/categories/think.png",
  topic: "think",
  ogImage: { url: "/assets/blog/categories/think.png" },
  content: "Content here",
};

const siteAuthor = {
  "@type": "Person",
  "@id": "https://www.qual.is/about",
  name: "Sean Van Osselaer",
  url: "https://www.qual.is/about",
};

describe("buildBlogPosting", () => {
  it("should describe the post by its title and excerpt", () => {
    expect(buildBlogPosting(post)).toMatchObject({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: "Test Post",
      description: "Test excerpt",
    });
  });

  it("should include the summary when the post has one", () => {
    const summarized = { ...post, inBrief: "The whole argument." };

    expect(buildBlogPosting(summarized).abstract).toBe("The whole argument.");
  });

  it("should leave the summary out when the post has none", () => {
    expect(JSON.stringify(buildBlogPosting(post))).not.toContain("abstract");
  });

  it("should identify the site author when the post uses their initials", () => {
    expect(buildBlogPosting(post).author).toEqual(siteAuthor);
  });

  it("should identify the site author when the post uses their full name", () => {
    const signedInFull = {
      ...post,
      author: { ...post.author, name: "Sean Van Osselaer" },
    };

    expect(buildBlogPosting(signedInFull).author).toEqual(siteAuthor);
  });

  it("should name only the guest when someone else wrote the post", () => {
    const guestPost = {
      ...post,
      author: { ...post.author, name: "Guest Writer" },
    };

    expect(buildBlogPosting(guestPost).author).toEqual({
      "@type": "Person",
      name: "Guest Writer",
    });
  });

  it("should name the site author as the publisher", () => {
    expect(buildBlogPosting(post).publisher).toEqual(siteAuthor);
  });

  it("should use the absolute URL of the image generated for the post", () => {
    expect(buildBlogPosting(post).image).toBe(
      "https://www.qual.is/posts/test-post/opengraph-image"
    );
  });

  it("should point to the page of the post", () => {
    expect(buildBlogPosting(post).mainEntityOfPage).toEqual({
      "@type": "WebPage",
      "@id": "https://www.qual.is/posts/test-post",
    });
  });

  it("should use the published date as the modified date when the post has not been modified", () => {
    expect(buildBlogPosting(post)).toMatchObject({
      datePublished: "2026-01-15",
      dateModified: "2026-01-15",
    });
  });

  it("should use the last modified date when the post has been modified", () => {
    const modifiedPost = { ...post, lastModified: "2026-02-01" };

    expect(buildBlogPosting(modifiedPost).dateModified).toBe("2026-02-01");
  });
});

describe("buildFaqPage", () => {
  const faqs = [{ question: "Why?", answer: "Because." }];

  it("should identify the FAQ by its address on the about page", () => {
    expect(buildFaqPage(faqs)).toMatchObject({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": "https://www.qual.is/about#faq",
      url: "https://www.qual.is/about",
    });
  });

  it("should pair each question with its answer", () => {
    expect(buildFaqPage(faqs).mainEntity).toEqual([
      {
        "@type": "Question",
        name: "Why?",
        acceptedAnswer: { "@type": "Answer", text: "Because." },
      },
    ]);
  });
});
