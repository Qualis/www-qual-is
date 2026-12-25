import { describe, it, expect } from "vitest";
import { metadata } from "./page";

describe("Blog page metadata", () => {
  it("should name the blog as its canonical URL", () => {
    expect(metadata.alternates?.canonical).toBe("https://www.qual.is/blog");
  });

  it("should share the site name and image when a link to the blog is posted", () => {
    expect(metadata.openGraph).toMatchObject({
      siteName: "qual.is",
      locale: "en_US",
      images: ["https://www.qual.is/assets/open-graph-large.png"],
    });
  });
});
