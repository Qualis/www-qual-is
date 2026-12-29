import { readdirSync } from "fs";
import { describe, it, expect } from "vitest";
import { POST_DRAWINGS } from "./postDrawings";

const drawings = [...POST_DRAWINGS];

describe("POST_DRAWINGS", () => {
  it("should only hold drawings of posts that exist", () => {
    const posts = readdirSync("_posts").map((file) =>
      file.replace(/\.md$/, "")
    );

    expect([...POST_DRAWINGS.keys()].filter((s) => !posts.includes(s))).toEqual(
      []
    );
  });

  it.each(drawings)("should have a line to redraw for %s", (_, drawing) => {
    expect(drawing.some(([kind]) => /line$/i.test(kind))).toBe(true);
  });

  it("should not draw two posts the same way", () => {
    expect(
      new Set(drawings.map(([, drawing]) => JSON.stringify(drawing))).size
    ).toBe(drawings.length);
  });
});
