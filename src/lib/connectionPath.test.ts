import { describe, it, expect } from "vitest";
import { getConnectionPath } from "./connectionPath";

function getNumbers(path: string) {
  return Array.from(path.matchAll(/-?[\d.]+/g), ([number]) => Number(number));
}

function getHorizontalPositions(path: string) {
  return getNumbers(path).filter((_, index) => index % 2 === 0);
}

describe("getConnectionPath", () => {
  it("should draw a straight line to the main service", () => {
    expect(getConnectionPath([100, 20], [200, 80], "main")).toBe(
      "M100 20L200 80"
    );
  });

  it("should draw a curve to another service", () => {
    expect(getConnectionPath([100, 20], [200, 80], "other")).toMatch(
      /^M100 20C.* 200 80$/
    );
  });

  it("should keep the curve between the two columns", () => {
    const positions = getHorizontalPositions(
      getConnectionPath([100, 20], [200, 900], "other")
    );

    expect(Math.min(...positions)).toBe(100);
    expect(Math.max(...positions)).toBe(200);
  });

  it.each(["main", "other"] as const)(
    "should bend the line to the %s service outwards when both ends are in one column",
    (kind) => {
      const [, firstBend = 0, secondBend = 0] = getHorizontalPositions(
        getConnectionPath([20, 30], [20, 90], kind)
      );

      expect(firstBend).toBeLessThan(20);
      expect(secondBend).toBeLessThan(20);
    }
  );

  it("should bend longer lines further so that they stay apart", () => {
    const [, nearBend = 0] = getHorizontalPositions(
      getConnectionPath([20, 30], [20, 90], "main")
    );
    const [, farBend = 0] = getHorizontalPositions(
      getConnectionPath([20, 30], [20, 400], "main")
    );

    expect(farBend).toBeLessThan(nearBend);
  });

  it("should keep even the longest line from bending past the edge of its column", () => {
    const [start = 0, firstBend = 0, secondBend = 0, end = 0] =
      getHorizontalPositions(getConnectionPath([20, 30], [20, 5000], "main"));

    const furthestOut = (start + 3 * firstBend + 3 * secondBend + end) / 8;

    expect(furthestOut).toBeGreaterThanOrEqual(0);
  });

  it("should bend a line that goes up as far as one that goes down", () => {
    const [, downwards] = getHorizontalPositions(
      getConnectionPath([20, 30], [20, 90], "main")
    );
    const [, upwards] = getHorizontalPositions(
      getConnectionPath([20, 90], [20, 30], "main")
    );

    expect(upwards).toBe(downwards);
  });
});
