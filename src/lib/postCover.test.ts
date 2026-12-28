import { describe, it, expect } from "vitest";
import { CoverDot } from "@/interfaces/post";
import { getPostCover } from "./postCover";

interface Line {
  readonly start: CoverDot;
  readonly end: CoverDot;
}

function getSide({ start, end }: Line, [x, y]: CoverDot) {
  return Math.sign(
    (end[0] - start[0]) * (y - start[1]) - (end[1] - start[1]) * (x - start[0])
  );
}

function isCrossing(line: Line, other: Line) {
  return (
    getSide(line, other.start) !== getSide(line, other.end) &&
    getSide(other, line.start) !== getSide(other, line.end)
  );
}

describe("getPostCover", () => {
  it("should draw one more dot for every 300 words", () => {
    expect(getPostCover("a-post", 1800).dots).toHaveLength(
      getPostCover("a-post", 1500).dots.length + 1
    );
  });

  it.each([10, 215, 700])(
    "should draw a shape instead of a single line for a post of %i words",
    (words) => {
      expect(getPostCover("a-post", words).dots.length).toBeGreaterThan(2);
    }
  );

  it("should draw the same cover every time for the same post", () => {
    expect(getPostCover("a-post", 1500)).toEqual(getPostCover("a-post", 1500));
  });

  it("should draw different covers for posts of the same length", () => {
    expect(getPostCover("a-post", 1500)).not.toEqual(
      getPostCover("another-post", 1500)
    );
  });

  it("should start from the dot furthest to the left", () => {
    const { dots } = getPostCover("a-post", 3000);

    expect(dots[0]?.[0]).toBe(Math.min(...dots.map(([x]) => x)));
  });

  it.each(["after-the-artifact", "the-three-day-wait", "a-post"])(
    "should not let the line cross itself for %s",
    (slug) => {
      const { dots } = getPostCover(slug, 6000);
      const lines = dots
        .slice(1)
        .map((end, index) => ({ start: dots.at(index) ?? end, end }));

      const crossings = lines.flatMap((line, index) =>
        lines.slice(index + 2).filter((other) => isCrossing(line, other))
      );

      expect(crossings).toEqual([]);
    }
  );

  it("should keep the dots of a long post apart", () => {
    const { dots } = getPostCover("a-post", 6000);
    const distances = dots.flatMap(([x, y], index) =>
      dots.slice(index + 1).map(([x2, y2]) => Math.hypot(x2 - x, y2 - y))
    );

    expect(Math.min(...distances)).toBeGreaterThan(10);
  });

  it("should keep every dot inside the cover", () => {
    const { dots, backgroundDots } = getPostCover("a-post", 6000);

    expect(
      [...dots, ...backgroundDots].filter(
        ([x, y]) => x < 0 || x > 300 || y < 0 || y > 124
      )
    ).toEqual([]);
  });

  it("should scatter faint dots behind the line", () => {
    expect(getPostCover("a-post", 10).backgroundDots).toHaveLength(14);
  });
});
