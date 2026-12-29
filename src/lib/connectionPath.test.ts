import { describe, it, expect } from "vitest";
import { getConnectionPath } from "./connectionPath";

function getHorizontalPositions(path: string) {
  return Array.from(path.matchAll(/-?[\d.]+/g), ([number]) =>
    Number(number)
  ).filter((_, index) => index % 2 === 0);
}

describe("getConnectionPath", () => {
  it("should draw a curve between two columns", () => {
    expect(getConnectionPath([100, 20], [200, 80])).toMatch(
      /^M100 20C.* 200 80$/
    );
  });

  it("should keep the curve between the two columns", () => {
    const positions = getHorizontalPositions(
      getConnectionPath([100, 20], [200, 900])
    );

    expect(Math.min(...positions)).toBe(100);
    expect(Math.max(...positions)).toBe(200);
  });

  it("should draw a straight line when both ends are in one column", () => {
    expect(getConnectionPath([20, 30], [20, 90])).toBe("M20 30L20 90");
  });
});
