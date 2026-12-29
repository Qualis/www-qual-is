export type Color = readonly [red: number, green: number, blue: number];
export type Random = () => number;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface Area extends Size {
  readonly left: number;
  readonly top: number;
}

export interface Dot extends Point {
  readonly radius: number;
  readonly color: Color;
  readonly opacity: number;
}

interface Twinkle {
  readonly twinkleSpeed: number;
  readonly twinkleStart: number;
}

export interface DustStar extends Dot, Twinkle {
  readonly depth: number;
}

export interface Star extends Twinkle {
  readonly home: Point;
  readonly size: number;
  readonly color: Color;
  readonly rayLength: number;
  readonly depth: number;
  x: number;
  y: number;
  glow: number;
}

export interface LetterStar extends Star {
  readonly start: Point;
  readonly settlesAt: number;
  readonly connectsAt: number;
}

export interface Letter {
  readonly stars: readonly LetterStar[];
  readonly connectsAt: number;
  readonly isClosed: boolean;
}

export interface NightSky extends Size {
  readonly clouds: readonly Dot[];
  readonly specks: readonly Dot[];
  readonly dust: readonly DustStar[];
  readonly stars: readonly Star[];
  readonly constellations: readonly (readonly Star[])[];
  readonly path: readonly Star[];
  readonly letters: readonly Letter[];
}

interface LetterShape {
  readonly corners: readonly (readonly [x: number, y: number])[];
  readonly connectsAt: number;
  readonly isClosed: boolean;
}

interface Band {
  readonly from: Point;
  readonly to: Point;
  readonly spread: number;
}

export const SKY_COLORS = {
  white: [255, 255, 255],
  lightBlue: [224, 240, 255],
  secondaryBlue: [44, 148, 238],
  mainBlue: [29, 63, 196],
  darkBlue: [6, 13, 38],
  yellow: [255, 204, 26],
  orange: [245, 106, 29],
} satisfies Record<string, Color>;

export const LETTER_CONNECT_SECONDS = 0.6;

const SEED = 23;
const FULL_TURN = Math.PI * 2;
const WIDE_SKY_WIDTH = 1024;

const LETTER_SHAPES: readonly LetterShape[] = [
  {
    connectsAt: 1.1,
    isClosed: false,
    corners: [
      [100, 60],
      [80, 60],
      [60, 60],
      [40, 80],
      [50, 100],
      [70, 100],
      [90, 100],
      [110, 120],
      [100, 140],
      [80, 140],
      [60, 140],
    ],
  },
  {
    connectsAt: 1.5,
    isClosed: false,
    corners: [
      [130, 60],
      [140, 80],
      [150, 100],
      [160, 120],
      [170, 140],
      [180, 120],
      [190, 100],
      [200, 80],
      [210, 60],
    ],
  },
  {
    connectsAt: 1.9,
    isClosed: true,
    corners: [
      [240, 60],
      [260, 60],
      [280, 60],
      [300, 80],
      [300, 100],
      [300, 120],
      [280, 140],
      [260, 140],
      [240, 140],
      [220, 120],
      [220, 100],
      [220, 80],
    ],
  },
];

const WORD_SHAPE = { centerX: 170, centerY: 100, width: 272, height: 92 };
const WORD_SHARE_OF_SLOT = { width: 0.66, height: 0.7 };
const MAXIMUM_WORD_WIDTH = 370;
const SETTLE_INTERVAL_SECONDS = 0.014;
const MINIMUM_SCATTER_HEIGHT = 300;

const CLOUD_COUNT = 26;
const PIXELS_PER_SPECK = 420;
const PIXELS_PER_DUST_STAR = 1700;
const MAXIMUM_DUST_STARS = 800;
const PIXELS_PER_STAR = 7200;
const MAXIMUM_STAR_ATTEMPTS = 2400;
const MINIMUM_STAR_DISTANCE = 40;
const STAR_DISTANCE_TO_WORD = 12;
const SHARE_OF_STARS_WITH_RAYS = 0.13;

const CONSTELLATIONS = { onWideSky: 8, onNarrowSky: 4 };
const WIDE_SKY_CONSTELLATIONS_START = 0.42;
const SHORTEST_CONSTELLATION_LINE = 52;
const LONGEST_CONSTELLATION_LINE = 150;
const FEWEST_CONSTELLATION_STARS = 3;
const LINE_DISTANCE_TO_WORD = 10;
const PATH_START_ABOVE_SLOT = 28;
const PATH_STOPS = [
  { along: 0.94, down: 0 },
  { along: 0.68, down: 0.45 },
  { along: 0.45, down: 0.2 },
  { along: 0.21, down: 0.62 },
];
const PATH_STOP_REACH = 22;

const STEPS_ALONG_LINE = Array.from({ length: 11 }, (_, step) => step / 10);

export function createRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let hash = Math.imul(state ^ (state >>> 15), 1 | state);
    hash = (hash + Math.imul(hash ^ (hash >>> 7), 61 | hash)) ^ hash;
    return ((hash ^ (hash >>> 14)) >>> 0) / 2 ** 32;
  };
}

export function mix(from: number, to: number, share: number) {
  return from + (to - from) * share;
}

export function mixColors(from: Color, to: Color, share: number): Color {
  return [
    mix(from[0], to[0], share),
    mix(from[1], to[1], share),
    mix(from[2], to[2], share),
  ];
}

export function getDistance(from: Point, to: Point) {
  return Math.hypot(from.x - to.x, from.y - to.y);
}

export function getPointBetween(from: Point, to: Point, share: number): Point {
  return { x: mix(from.x, to.x, share), y: mix(from.y, to.y, share) };
}

function isInside(area: Area, { x, y }: Point, margin: number) {
  return (
    x > area.left - margin &&
    x < area.left + area.width + margin &&
    y > area.top - margin &&
    y < area.top + area.height + margin
  );
}

function isLineOver(area: Area, from: Point, to: Point) {
  return STEPS_ALONG_LINE.some((share) =>
    isInside(area, getPointBetween(from, to, share), LINE_DISTANCE_TO_WORD)
  );
}

function getSpreadAroundZero(random: Random) {
  return (random() + random() + random() + random() - 2) / 2;
}

function getWordScale(slot: Area) {
  return Math.min(
    Math.min(slot.width * WORD_SHARE_OF_SLOT.width, MAXIMUM_WORD_WIDTH) /
      WORD_SHAPE.width,
    (slot.height * WORD_SHARE_OF_SLOT.height) / WORD_SHAPE.height
  );
}

function getCenter({ left, top, width, height }: Area): Point {
  return { x: left + width / 2, y: top + height / 2 };
}

function getWordArea(slot: Area): Area {
  const scale = getWordScale(slot);
  const center = getCenter(slot);
  const width = WORD_SHAPE.width * scale;
  const height = WORD_SHAPE.height * scale;
  return {
    left: center.x - width / 2,
    top: center.y - height / 2,
    width,
    height,
  };
}

function createLetters(slot: Area, random: Random): readonly Letter[] {
  const scale = getWordScale(slot);
  const center = getCenter(slot);
  const scatterHeight = Math.max(slot.height, MINIMUM_SCATTER_HEIGHT);
  let settledStars = 0;

  return LETTER_SHAPES.map(({ corners, connectsAt, isClosed }) => {
    const lineCount = isClosed ? corners.length : corners.length - 1;
    return {
      connectsAt,
      isClosed,
      stars: corners.map(([x, y], linesBefore) => {
        const home = {
          x: center.x + (x - WORD_SHAPE.centerX) * scale,
          y: center.y + (y - WORD_SHAPE.centerY) * scale,
        };
        return {
          ...home,
          home,
          start: {
            x: center.x + (random() - 0.5) * slot.width * 1.2,
            y: center.y + (random() - 0.5) * scatterHeight,
          },
          size: 1.9 + random() * 1.1,
          twinkleStart: random() * FULL_TURN,
          twinkleSpeed: 1.1,
          connectsAt:
            connectsAt + (LETTER_CONNECT_SECONDS * linesBefore) / lineCount,
          settlesAt: settledStars++ * SETTLE_INTERVAL_SECONDS,
          color: SKY_COLORS.white,
          rayLength: 0,
          depth: 0.35,
          glow: 0,
        };
      }),
    };
  });
}

function getMilkyWay({ width, height }: Size): Band {
  return width >= WIDE_SKY_WIDTH
    ? {
        from: { x: width * 0.36, y: height * 1.12 },
        to: { x: width * 1.04, y: -height * 0.1 },
        spread: height * 0.3,
      }
    : {
        from: { x: -width * 0.15, y: height * 1.02 },
        to: { x: width * 1.15, y: height * 0.52 },
        spread: height * 0.17,
      };
}

function getPointInBand({ from, to }: Band, along: number, offset: number) {
  const length = getDistance(from, to);
  const middle = getPointBetween(from, to, along);
  return {
    x: middle.x - ((to.y - from.y) / length) * offset,
    y: middle.y + ((to.x - from.x) / length) * offset,
  };
}

function createClouds(band: Band, random: Random): readonly Dot[] {
  return Array.from({ length: CLOUD_COUNT }, (_, order) => {
    const offset = getSpreadAroundZero(random) * band.spread * 0.7;
    return {
      ...getPointInBand(band, order / (CLOUD_COUNT - 1), offset),
      radius: band.spread * (0.6 + random() * 0.8),
      color: random() < 0.78 ? SKY_COLORS.mainBlue : SKY_COLORS.secondaryBlue,
      opacity: 0.045 + random() * 0.06,
    };
  });
}

function createSpecks(
  { width, height }: Size,
  band: Band,
  word: Area,
  random: Random
): readonly Dot[] {
  const count = Math.ceil((width * height) / PIXELS_PER_SPECK);
  return Array.from({ length: count }, () => {
    const along = random();
    const offset = getSpreadAroundZero(random) * band.spread * 1.5;
    const position = getPointInBand(band, along, offset);
    return {
      ...position,
      color: random() < 0.6 ? SKY_COLORS.lightBlue : SKY_COLORS.secondaryBlue,
      opacity:
        (0.1 + random() * 0.42) * (isInside(word, position, 4) ? 0.45 : 1),
      radius: 0.3 + random() * 0.5,
    };
  });
}

function getDustColor(tint: number): Color {
  if (tint < 0.62) {
    return SKY_COLORS.white;
  }
  if (tint < 0.86) {
    return SKY_COLORS.lightBlue;
  }
  return tint < 0.95 ? SKY_COLORS.secondaryBlue : SKY_COLORS.yellow;
}

function createDust(
  { width, height }: Size,
  word: Area,
  random: Random
): readonly DustStar[] {
  const count = Math.min(
    MAXIMUM_DUST_STARS,
    Math.round((width * height) / PIXELS_PER_DUST_STAR)
  );
  return Array.from({ length: count }, () => {
    const position = { x: random() * width, y: random() * height };
    const depth = 0.15 + random() * 0.5;
    const tint = random();
    return {
      ...position,
      depth,
      radius: 0.5 + depth * 1.9 * random(),
      opacity:
        (0.45 + random() * 0.55) * (isInside(word, position, 0) ? 0.5 : 1),
      color: getDustColor(tint),
      twinkleSpeed: 0.4 + random() * 1.7,
      twinkleStart: random() * FULL_TURN,
    };
  });
}

function getStarColor(tint: number): Color {
  const { white, lightBlue, secondaryBlue, yellow, orange } = SKY_COLORS;
  if (tint < 0.6) {
    return white;
  }
  if (tint < 0.88) {
    return mixColors(lightBlue, secondaryBlue, 0.35);
  }
  return tint < 0.95
    ? mixColors(white, yellow, 0.6)
    : mixColors(white, orange, 0.55);
}

function createStars(
  { width, height }: Size,
  word: Area,
  random: Random
): readonly Star[] {
  const wantedCount = (width * height) / PIXELS_PER_STAR;
  const stars: Star[] = [];

  for (
    let attempt = 0;
    attempt < MAXIMUM_STAR_ATTEMPTS && stars.length < wantedCount;
    attempt++
  ) {
    const home = { x: random() * width, y: random() * height };
    const isTooClose =
      isInside(word, home, STAR_DISTANCE_TO_WORD) ||
      stars.some(
        (star) => getDistance(star.home, home) < MINIMUM_STAR_DISTANCE
      );
    if (!isTooClose) {
      const hasRays = random() < SHARE_OF_STARS_WITH_RAYS;
      const tint = random();
      stars.push({
        ...home,
        home,
        size: 1.3 + random() ** 1.8 * 2.1,
        rayLength: hasRays ? 12 + random() * 16 : 0,
        color: getStarColor(tint),
        twinkleSpeed: 0.4 + random(),
        twinkleStart: random() * FULL_TURN,
        depth: 0.7 + random() * 0.5,
        glow: 0,
      });
    }
  }
  return stars;
}

function findNextStar(
  from: Star,
  stars: readonly Star[],
  joined: ReadonlySet<Star>,
  word: Area
) {
  return stars
    .map((star) => ({ star, distance: getDistance(from.home, star.home) }))
    .filter(
      ({ star, distance }) =>
        !joined.has(star) &&
        distance > SHORTEST_CONSTELLATION_LINE &&
        distance < LONGEST_CONSTELLATION_LINE &&
        !isLineOver(word, from.home, star.home)
    )
    .sort((a, b) => a.distance - b.distance)[0]?.star;
}

function createConstellations(
  { width }: Size,
  stars: readonly Star[],
  word: Area,
  random: Random
) {
  const isWide = width >= WIDE_SKY_WIDTH;
  const joined = new Set<Star>();
  const firstStars = stars.filter(
    ({ home }) => !isWide || home.x > width * WIDE_SKY_CONSTELLATIONS_START
  );
  const count = isWide ? CONSTELLATIONS.onWideSky : CONSTELLATIONS.onNarrowSky;

  return Array.from({ length: count }, () => {
    const constellation: Star[] = [];
    let next = firstStars.at(Math.floor(random() * firstStars.length));
    if (next && joined.has(next)) {
      return constellation;
    }
    while (next) {
      constellation.push(next);
      joined.add(next);
      next =
        constellation.length <= 3 + Math.floor(random() * 3)
          ? findNextStar(next, stars, joined, word)
          : undefined;
    }
    return constellation;
  }).filter(({ length }) => length >= FEWEST_CONSTELLATION_STARS);
}

function createPathStar(home: Point, random: Random): Star {
  return {
    ...home,
    home,
    size: 2 + random() * 0.8,
    rayLength: 0,
    color: SKY_COLORS.white,
    twinkleSpeed: 0.4 + random(),
    twinkleStart: random() * FULL_TURN,
    depth: 0.7,
    glow: 0,
  };
}

function createPathToWord(
  slot: Area,
  letters: readonly Letter[],
  stars: readonly Star[],
  random: Random
): readonly Star[] {
  const { home: end } = letters.flatMap((letter) => letter.stars).at(0) as Star;
  const path = PATH_STOPS.map(({ along, down }) => {
    const stop = {
      x: mix(end.x, slot.left + slot.width, along),
      y: mix(slot.top - PATH_START_ABOVE_SLOT, end.y, down),
    };
    return (
      stars.find(({ home }) => getDistance(home, stop) < PATH_STOP_REACH) ??
      createPathStar(stop, random)
    );
  });
  return [...new Set(path)];
}

export function createNightSky(size: Size, wordSlot: Area): NightSky {
  const random = createRandom(SEED);
  const word = getWordArea(wordSlot);
  const letters = createLetters(wordSlot, random);
  const milkyWay = getMilkyWay(size);
  const clouds = createClouds(milkyWay, random);
  const specks = createSpecks(size, milkyWay, word, random);
  const dust = createDust(size, word, random);
  const stars = createStars(size, word, random);
  const constellations = createConstellations(size, stars, word, random);

  const path = createPathToWord(wordSlot, letters, stars, random);

  return {
    ...size,
    clouds,
    specks,
    dust,
    stars,
    constellations,
    path,
    letters,
  };
}
