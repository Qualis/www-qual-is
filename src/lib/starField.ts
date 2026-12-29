import {
  createRandom,
  getDistance,
  type Area,
  type Point,
  type Size,
} from "./nightSky";

export interface FieldStar extends Point {
  readonly size: number;
}

export const FIELD_SIZE: Size = { width: 1600, height: 440 };

const SEED = 7;
const STAR_SIZES = [2, 3, 4.5];
const STARS_PER_SIZE = 30;
const POINTER_REACH = 90;

function createStars(): readonly FieldStar[] {
  const random = createRandom(SEED);
  return STAR_SIZES.flatMap((size) =>
    Array.from({ length: STARS_PER_SIZE }, () => ({
      x: Math.round(random() * FIELD_SIZE.width),
      y: Math.round(random() * FIELD_SIZE.height),
      size,
    }))
  );
}

export const FIELD_STARS = createStars();

export function getPlaceInField(
  place: Point,
  { left, top, width, height }: Area
): Point {
  const scale = Math.max(width / FIELD_SIZE.width, height / FIELD_SIZE.height);
  return {
    x: FIELD_SIZE.width / 2 + (place.x - left - width / 2) / scale,
    y: FIELD_SIZE.height / 2 + (place.y - top - height / 2) / scale,
  };
}

function sortByDistance(place: Point) {
  return FIELD_STARS.map((star) => ({
    star,
    distance: getDistance(place, star),
  })).sort((a, b) => a.distance - b.distance);
}

export function findStarNear(place: Point): FieldStar | undefined {
  return sortByDistance(place).find(({ distance }) => distance < POINTER_REACH)
    ?.star;
}

export function getNeighbours(
  star: FieldStar,
  count: number
): readonly FieldStar[] {
  return sortByDistance(star)
    .filter((other) => other.star !== star)
    .slice(0, count)
    .map((other) => other.star);
}
