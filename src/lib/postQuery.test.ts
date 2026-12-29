import { describe, it, expect } from "vitest";
import { PostSummary } from "@/interfaces/post";
import {
  EVERY_POST,
  findPosts,
  PostQuery,
  readPostQuery,
  writePostQuery,
} from "./postQuery";

const TODAY = "2026-12-29";
const TOPICS = ["engineer", "lead"];

function createPost(slug: string, details: Partial<PostSummary>): PostSummary {
  return {
    slug,
    title: slug,
    date: "2026-01-01",
    topic: "engineer",
    excerpt: "",
    minutes: 5,
    cover: { dots: [], backgroundDots: [] },
    ...details,
  };
}

function findSlugs(posts: PostSummary[], change: Partial<PostQuery>) {
  return findPosts(posts, { ...EVERY_POST, ...change }, TODAY).map(
    ({ slug }) => slug
  );
}

describe("findPosts", () => {
  it("should list the newest post first when nothing is chosen", () => {
    const posts = [
      createPost("old", { date: "2022-01-01" }),
      createPost("new", { date: "2026-01-01" }),
    ];

    expect(findSlugs(posts, {})).toEqual(["new", "old"]);
  });

  it("should keep only the posts of the chosen topic", () => {
    const posts = [
      createPost("code", { topic: "engineer" }),
      createPost("influence", { topic: "lead" }),
    ];

    expect(findSlugs(posts, { topic: "lead" })).toEqual(["influence"]);
  });

  describe("by age", () => {
    const posts = [
      createPost("three-months", { date: "2026-09-29" }),
      createPost("just-over-three-months", { date: "2026-09-28" }),
      createPost("a-year", { date: "2025-12-29" }),
      createPost("just-over-a-year", { date: "2025-12-28" }),
    ];

    it("should keep posts up to three months old", () => {
      expect(findSlugs(posts, { age: "3-months" })).toEqual(["three-months"]);
    });

    it("should keep posts up to a year old", () => {
      expect(findSlugs(posts, { age: "year" })).toEqual([
        "three-months",
        "just-over-three-months",
        "a-year",
      ]);
    });

    it("should keep posts more than a year old", () => {
      expect(findSlugs(posts, { age: "older" })).toEqual(["just-over-a-year"]);
    });
  });

  describe("by search", () => {
    const posts = [
      createPost("ai", { title: "From AI to Reality" }),
      createPost("explain", { title: "How to Explain" }),
      createPost("cto", { excerpt: "A CTO's first 90 days" }),
    ];

    it("should find a word in the title whatever its case", () => {
      expect(findSlugs(posts, { search: "reality" })).toEqual(["ai"]);
    });

    it("should find a word in the summary", () => {
      expect(findSlugs(posts, { search: "days" })).toEqual(["cto"]);
    });

    it("should not find letters in the middle of a word", () => {
      expect(findSlugs(posts, { search: "ai" })).toEqual(["ai"]);
    });

    it("should find a word before it is typed in full", () => {
      expect(findSlugs(posts, { search: "expl" })).toEqual(["explain"]);
    });

    it("should need every word that was typed", () => {
      expect(findSlugs(posts, { search: "ai explain" })).toEqual([]);
    });

    it("should find a word with either kind of apostrophe", () => {
      expect(findSlugs(posts, { search: "cto’s" })).toEqual(["cto"]);
    });
  });

  it("should list the shortest read first when sorted by length", () => {
    const posts = [
      createPost("long", { minutes: 12 }),
      createPost("short", { minutes: 2 }),
    ];

    expect(findSlugs(posts, { sort: "shortest" })).toEqual(["short", "long"]);
  });

  it("should list the newer of two equally short posts first", () => {
    const posts = [
      createPost("old", { date: "2022-01-01" }),
      createPost("new", { date: "2026-01-01" }),
    ];

    expect(findSlugs(posts, { sort: "shortest" })).toEqual(["new", "old"]);
  });

  it("should leave the original list in its order", () => {
    const posts = [
      createPost("old", { date: "2022-01-01" }),
      createPost("new", { date: "2026-01-01" }),
    ];

    findSlugs(posts, {});

    expect(posts.map(({ slug }) => slug)).toEqual(["old", "new"]);
  });
});

describe("writePostQuery", () => {
  it("should leave the address clean when nothing is chosen", () => {
    expect(writePostQuery(EVERY_POST)).toBe("");
  });

  it("should name only what was chosen", () => {
    expect(writePostQuery({ ...EVERY_POST, topic: "lead", limit: 20 })).toBe(
      "?topic=lead&limit=20"
    );
  });
});

describe("readPostQuery", () => {
  it("should read back everything that was written", () => {
    const query = {
      search: "due diligence & more",
      topic: "lead",
      age: "year",
      sort: "shortest",
      limit: 30,
    };

    expect(readPostQuery(writePostQuery(query), TOPICS)).toEqual(query);
  });

  it("should show every post when the address is empty", () => {
    expect(readPostQuery("", TOPICS)).toEqual(EVERY_POST);
  });

  it.each([
    "?topic=cooking",
    "?age=ancient",
    "?sort=random",
    "?limit=-5",
    "?limit=many",
    "?limit=12.5",
  ])("should ignore what it does not know in %s", (address) => {
    expect(readPostQuery(address, TOPICS)).toEqual(EVERY_POST);
  });
});
