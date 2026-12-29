import { describe, it, expect } from "vitest";
import { boxes, circles } from "./coverShapes";

describe("circles", () => {
  it("should draw a circle around its centre", () => {
    expect(circles([50, 40, 10])).toBe(
      "M40 40a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z"
    );
  });

  it("should draw several circles as one shape", () => {
    expect(circles([50, 40, 10], [90, 40, 5])).toBe(
      circles([50, 40, 10]) + circles([90, 40, 5])
    );
  });
});

describe("boxes", () => {
  it("should draw a box with rounded corners from its top left corner", () => {
    expect(boxes([10, 20, 100, 50, 5])).toBe(
      "M15 20h90a5 5 0 0 1 5 5v40a5 5 0 0 1 -5 5h-90a5 5 0 0 1 -5 -5v-40a5 5 0 0 1 5 -5Z"
    );
  });

  it("should draw square corners when no radius is given", () => {
    expect(boxes([10, 20, 100, 50])).toBe(boxes([10, 20, 100, 50, 0]));
  });

  it("should draw several boxes as one shape", () => {
    expect(boxes([0, 0, 10, 10], [20, 0, 10, 10])).toBe(
      boxes([0, 0, 10, 10]) + boxes([20, 0, 10, 10])
    );
  });
});
