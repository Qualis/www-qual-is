import { PostCover } from "@/interfaces/post";
import { circles, COVER_SIZE } from "./coverShapes";
import { POST_DRAWINGS } from "./postDrawings";

export type CoverDot = readonly [x: number, y: number];

interface CoverDots {
  readonly dots: readonly CoverDot[];
  readonly backgroundDots: readonly CoverDot[];
}

const DOT_RADIUS = 4.5;
const BACKGROUND_DOT_RADIUS = 1.5;

const DOT_AREA = { left: 20, top: 18, width: 260, height: 92 };
const WORDS_PER_DOT = 300;
const SHORTEST_POST_DOTS = 3;
const BACKGROUND_DOTS = 14;
const PLACES_TRIED_PER_DOT = 14;

const HASH_START = 2166136261;
const HASH_MULTIPLIER = 16777619;
const RANDOM_STEP = 0x6d2b79f5;
const RANDOM_RANGE = 2 ** 32;

function hashText(text: string) {
  return Array.from(text).reduce(
    (hash, letter) => Math.imul(hash ^ letter.charCodeAt(0), HASH_MULTIPLIER),
    HASH_START
  );
}

function createRepeatableRandom(seedText: string) {
  let state = hashText(seedText);
  return () => {
    state = (state + RANDOM_STEP) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / RANDOM_RANGE;
  };
}

function roundToTenth(value: number) {
  return Math.round(value * 10) / 10;
}

function getDistance([x1, y1]: CoverDot, [x2, y2]: CoverDot) {
  return Math.hypot(x1 - x2, y1 - y2);
}

function getDistanceToNearest(place: CoverDot, dots: readonly CoverDot[]) {
  return Math.min(...dots.map((dot) => getDistance(place, dot)));
}

function findBest(
  dots: readonly CoverDot[],
  isBetter: (dot: CoverDot, best: CoverDot) => boolean
) {
  return dots.reduce((best, dot) => (isBetter(dot, best) ? dot : best));
}

function placeDotsApart(count: number, random: () => number) {
  const { left, top, width, height } = DOT_AREA;
  const dots: CoverDot[] = [];
  while (dots.length < count) {
    const places = Array.from(
      { length: PLACES_TRIED_PER_DOT },
      (): CoverDot => [
        roundToTenth(left + random() * width),
        roundToTenth(top + random() * height),
      ]
    );
    dots.push(
      findBest(
        places,
        (place, best) =>
          getDistanceToNearest(place, dots) > getDistanceToNearest(best, dots)
      )
    );
  }
  return dots;
}

function connectNearestFirst(dots: readonly CoverDot[]) {
  let current = findBest(dots, ([x], [leftmostX]) => x < leftmostX);
  let unconnected = dots.filter((dot) => dot !== current);
  const connected = [current];
  while (unconnected.length > 0) {
    const previous = current;
    current = findBest(
      unconnected,
      (dot, nearest) =>
        getDistance(dot, previous) < getDistance(nearest, previous)
    );
    unconnected = unconnected.filter((dot) => dot !== current);
    connected.push(current);
  }
  return connected;
}

function getLineLength(dots: readonly CoverDot[]) {
  return dots
    .slice(1)
    .reduce(
      (length, dot, index) =>
        length + getDistance(dots.at(index) as CoverDot, dot),
      0
    );
}

function untangle(dots: readonly CoverDot[]): readonly CoverDot[] {
  const length = getLineLength(dots);
  for (let from = 1; from < dots.length - 1; from++) {
    for (let to = from + 2; to <= dots.length; to++) {
      const turnedAround = [
        ...dots.slice(0, from),
        ...dots.slice(from, to).reverse(),
        ...dots.slice(to),
      ];
      if (getLineLength(turnedAround) < length) {
        return untangle(turnedAround);
      }
    }
  }
  return dots;
}

export function placeDots(slug: string, words: number): CoverDots {
  const random = createRepeatableRandom(slug);
  const dotCount = SHORTEST_POST_DOTS + Math.round(words / WORDS_PER_DOT);
  return {
    dots: untangle(connectNearestFirst(placeDotsApart(dotCount, random))),
    backgroundDots: Array.from({ length: BACKGROUND_DOTS }, () => [
      roundToTenth(random() * COVER_SIZE.width),
      roundToTenth(random() * COVER_SIZE.height),
    ]),
  };
}

function drawDots(dots: readonly CoverDot[], radius: number) {
  return circles(...dots.map(([x, y]) => [x, y, radius] as const));
}

export function connectDots({ dots, backgroundDots }: CoverDots): PostCover {
  return [
    ["faint", drawDots(backgroundDots, BACKGROUND_DOT_RADIUS)],
    ["line", `M${dots.map(([x, y]) => `${x} ${y}`).join("L")}`],
    ["solid", drawDots(dots.slice(0, -1), DOT_RADIUS)],
    ["accent", drawDots(dots.slice(-1), DOT_RADIUS)],
  ];
}

export function getPostCover(slug: string, words: number): PostCover {
  return POST_DRAWINGS.get(slug) ?? connectDots(placeDots(slug, words));
}
