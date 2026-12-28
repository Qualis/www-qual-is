import { describe, it, expect } from "vitest";
import { findSiteAuthor } from "./siteAuthor";

describe("findSiteAuthor", () => {
  it("should find the site author when a post is signed with initials", () => {
    expect(findSiteAuthor("SVO")).toMatchObject({
      name: "Sean Van Osselaer",
      url: "https://www.qual.is/about",
    });
  });

  it("should find the site author when a post is signed in full", () => {
    expect(findSiteAuthor("Sean Van Osselaer")).toMatchObject({
      name: "Sean Van Osselaer",
      url: "https://www.qual.is/about",
    });
  });

  it("should find nobody when someone else wrote the post", () => {
    expect(findSiteAuthor("Guest Writer")).toBeNull();
  });
});
