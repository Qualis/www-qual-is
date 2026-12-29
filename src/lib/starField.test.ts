import { describe, it, expect } from "vitest";
import {
  FIELD_SIZE,
  FIELD_STARS,
  findStarNear,
  getNeighbours,
  getPlaceInField,
  type FieldStar,
} from "./starField";

const firstStar = FIELD_STARS.at(0) as FieldStar;

describe("FIELD_STARS", () => {
  it("should keep every star inside the field", () => {
    const outside = FIELD_STARS.filter(
      ({ x, y }) =>
        x < 0 || x > FIELD_SIZE.width || y < 0 || y > FIELD_SIZE.height
    );

    expect(outside).toEqual([]);
  });
});

describe("getPlaceInField", () => {
  it("should find the middle of the field in the middle of the section", () => {
    const place = getPlaceInField(
      { x: 640, y: 300 },
      { left: 0, top: 100, width: 1280, height: 400 }
    );

    expect(place).toEqual({ x: 800, y: 220 });
  });

  it("should cut off the sides of the field when the section is narrow", () => {
    const place = getPlaceInField(
      { x: 0, y: 0 },
      { left: 0, top: 0, width: 440, height: 880 }
    );

    expect(place).toEqual({ x: 690, y: 0 });
  });

  it("should cut off the top of the field when the section is wide", () => {
    const place = getPlaceInField(
      { x: 0, y: 0 },
      { left: 0, top: 0, width: 3200, height: 440 }
    );

    expect(place).toEqual({ x: 0, y: 110 });
  });
});

describe("findStarNear", () => {
  it("should find the star at a place", () => {
    expect(findStarNear(firstStar)).toBe(firstStar);
  });

  it("should find nothing when every star is far away", () => {
    expect(findStarNear({ x: -500, y: -500 })).toBeUndefined();
  });
});

describe("getNeighbours", () => {
  it("should give as many stars as asked for", () => {
    expect(getNeighbours(firstStar, 3)).toHaveLength(3);
  });

  it("should leave out the star itself", () => {
    expect(getNeighbours(firstStar, FIELD_STARS.length)).not.toContain(
      firstStar
    );
  });
});
