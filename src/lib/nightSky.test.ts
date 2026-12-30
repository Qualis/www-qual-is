import { describe, expect, it } from "vitest";
import {
  createNightSky,
  createRandom,
  getDistance,
  getPointBetween,
  mixColors,
  SKY_COLORS,
  type Area,
  type LetterStar,
  type Point,
  type Star,
} from "./nightSky";

const LAPTOP = { width: 1440, height: 835 };
const LAPTOP_SLOT = { left: 744, top: 237, width: 584, height: 360 };
const PHONE = { width: 375, height: 774 };
const PHONE_SLOT = { left: 16, top: 600, width: 343, height: 150 };

const laptopSky = createNightSky(LAPTOP, LAPTOP_SLOT);
const phoneSky = createNightSky(PHONE, PHONE_SLOT);

const screens = [
  { screen: "laptop", size: LAPTOP, slot: LAPTOP_SLOT, sky: laptopSky },
  { screen: "phone", size: PHONE, slot: PHONE_SLOT, sky: phoneSky },
];

function getLetterStars({ letters }: typeof laptopSky) {
  return letters.flatMap(({ stars }) => stars);
}

function getBounds(points: readonly Point[]): Area {
  const across = points.map(({ x }) => x);
  const down = points.map(({ y }) => y);
  const left = Math.min(...across);
  const top = Math.min(...down);
  return {
    left,
    top,
    width: Math.max(...across) - left,
    height: Math.max(...down) - top,
  };
}

function isInside({ left, top, width, height }: Area, { x, y }: Point) {
  return x >= left && x <= left + width && y >= top && y <= top + height;
}

function getHomes(stars: readonly Star[]) {
  return stars.map(({ home }) => home);
}

function getLineEnds(stars: readonly Star[]) {
  return stars.slice(1).map((to, order) => ({
    from: (stars.at(order) as Star).home,
    to: to.home,
  }));
}

describe("createRandom", () => {
  it("should repeat the same numbers for the same seed", () => {
    const first = createRandom(3);
    const second = createRandom(3);

    expect([first(), first(), first()]).toEqual([second(), second(), second()]);
  });

  it("should give other numbers for another seed", () => {
    expect(createRandom(3)()).not.toBe(createRandom(4)());
  });

  it("should stay between zero and one", () => {
    const random = createRandom(5);
    const numbers = Array.from({ length: 1000 }, random);

    expect(numbers.every((number) => number >= 0 && number < 1)).toBe(true);
  });
});

describe("mixColors", () => {
  it("should give the colour halfway between two colours", () => {
    expect(mixColors([0, 100, 200], [100, 200, 0], 0.5)).toEqual([
      50, 150, 100,
    ]);
  });
});

describe("getDistance", () => {
  it("should measure the straight line between two points", () => {
    expect(getDistance({ x: 1, y: 2 }, { x: 4, y: 6 })).toBe(5);
  });
});

describe("getPointBetween", () => {
  it("should give the point at a share of the way", () => {
    expect(getPointBetween({ x: 0, y: 10 }, { x: 100, y: 30 }, 0.25)).toEqual({
      x: 25,
      y: 15,
    });
  });
});

describe("createNightSky", () => {
  it("should chart the same sky every time", () => {
    expect(createNightSky(LAPTOP, LAPTOP_SLOT)).toEqual(laptopSky);
  });

  it("should spell SVO with a star for every dot of the letters", () => {
    expect(laptopSky.letters.map(({ stars }) => stars.length)).toEqual([
      11, 9, 12,
    ]);
  });

  it.each(screens)(
    "should center the word in its slot on a $screen",
    ({ sky, slot }) => {
      const word = getBounds(getHomes(getLetterStars(sky)));

      expect(word.left + word.width / 2).toBeCloseTo(
        slot.left + slot.width / 2
      );
      expect(word.top + word.height / 2).toBeCloseTo(
        slot.top + slot.height / 2
      );
    }
  );

  it.each(screens)(
    "should keep the whole word inside its slot on a $screen",
    ({ sky, slot }) => {
      const homes = getHomes(getLetterStars(sky));

      expect(homes.every((home) => isInside(slot, home))).toBe(true);
    }
  );

  it("should start the letter stars away from their places", () => {
    const distances = getLetterStars(laptopSky).map(({ start, home }) =>
      getDistance(start, home)
    );

    expect(Math.min(...distances)).toBeGreaterThan(1);
  });

  it("should settle the letter stars one after another", () => {
    const times = getLetterStars(laptopSky).map(({ settlesAt }) => settlesAt);

    expect(times).toEqual([...new Set(times)].sort((a, b) => a - b));
  });

  it("should light up the last star of an open letter when its line ends", () => {
    const [letter] = laptopSky.letters;
    const lastStar = letter?.stars.at(-1) as LetterStar;

    expect(lastStar.connectsAt).toBeCloseTo(1.7);
  });

  it("should light up the last star of a closed letter before its line returns", () => {
    const letter = laptopSky.letters.at(-1);
    const lastStar = letter?.stars.at(-1) as LetterStar;

    expect(lastStar.connectsAt).toBeCloseTo(1.9 + 0.55);
  });

  it.each(screens)(
    "should keep the other stars off the word on a $screen",
    ({ sky }) => {
      const word = getBounds(getHomes(getLetterStars(sky)));

      expect(sky.stars.some(({ home }) => isInside(word, home))).toBe(false);
    }
  );

  it("should keep the stars apart", () => {
    const distances = laptopSky.stars.flatMap((star, order) =>
      laptopSky.stars
        .slice(order + 1)
        .map((other) => getDistance(star.home, other.home))
    );

    expect(Math.min(...distances)).toBeGreaterThanOrEqual(40);
  });

  it.each(screens)(
    "should spread the stars and the dust inside the sky on a $screen",
    ({ sky, size }) => {
      const area = { left: 0, top: 0, ...size };
      const points = [...getHomes(sky.stars), ...sky.dust];

      expect(points.every((point) => isInside(area, point))).toBe(true);
    }
  );

  it("should give only some of the stars rays", () => {
    const starsWithRays = laptopSky.stars.filter(
      ({ rayLength }) => rayLength > 0
    );

    expect(starsWithRays.length).toBeGreaterThan(0);
    expect(starsWithRays.length).toBeLessThan(laptopSky.stars.length / 3);
  });

  it("should colour the dust with the palette", () => {
    const { white, lightBlue, secondaryBlue, yellow } = SKY_COLORS;

    expect(new Set(laptopSky.dust.map(({ color }) => color))).toEqual(
      new Set([white, lightBlue, secondaryBlue, yellow])
    );
  });

  it("should dim the dust behind the word", () => {
    const word = getBounds(getHomes(getLetterStars(laptopSky)));
    const dustBehindWord = laptopSky.dust.filter((star) =>
      isInside(word, star)
    );

    expect(dustBehindWord.length).toBeGreaterThan(0);
    expect(
      Math.max(...dustBehindWord.map(({ opacity }) => opacity))
    ).toBeLessThanOrEqual(0.5);
  });

  it("should run the milky way from the bottom to the top right on a laptop", () => {
    const first = laptopSky.clouds.at(0) as Point;
    const last = laptopSky.clouds.at(-1) as Point;

    expect(last.x).toBeGreaterThan(first.x);
    expect(last.y).toBeLessThan(first.y);
  });

  it("should keep the milky way in the lower half on a phone", () => {
    expect(phoneSky.clouds.every(({ y }) => y > PHONE.height * 0.4)).toBe(true);
  });

  it.each(screens)(
    "should join at least three stars in every constellation on a $screen",
    ({ sky }) => {
      const lengths = sky.constellations.map(({ length }) => length);

      expect(lengths.length).toBeGreaterThan(0);
      expect(Math.min(...lengths)).toBeGreaterThanOrEqual(3);
    }
  );

  it("should not join a star twice", () => {
    const joined = laptopSky.constellations.flat();

    expect(new Set(joined).size).toBe(joined.length);
  });

  it.each(screens)(
    "should not draw a constellation across the word on a $screen",
    ({ sky }) => {
      const word = getBounds(getHomes(getLetterStars(sky)));
      const pointsOnLines = sky.constellations
        .flatMap(getLineEnds)
        .flatMap(({ from, to }) =>
          [0.2, 0.4, 0.6, 0.8].map((share) => getPointBetween(from, to, share))
        );

      expect(pointsOnLines.some((point) => isInside(word, point))).toBe(false);
    }
  );

  it("should start the constellations beside the text on a laptop", () => {
    const starts = laptopSky.constellations.map(([first]) => first as Star);

    expect(Math.min(...starts.map(({ home }) => home.x))).toBeGreaterThan(
      LAPTOP.width * 0.4
    );
  });

  it.each(screens)(
    "should bring every star of the path closer to the S on a $screen",
    ({ sky }) => {
      const start = getLetterStars(sky).at(0) as LetterStar;
      const distances = getHomes(sky.path).map((home) =>
        getDistance(home, start.home)
      );

      expect(distances).toEqual([...distances].sort((a, b) => b - a));
    }
  );

  it.each(screens)(
    "should keep the path between the text and the word on a $screen",
    ({ sky, slot }) => {
      const word = getBounds(getHomes(getLetterStars(sky)));
      const path = getBounds(getHomes(sky.path));

      expect(path.top).toBeGreaterThan(slot.top - 48);
      expect(path.top + path.height).toBeLessThan(word.top);
    }
  );

  it("should use a star that already shines beside the path", () => {
    const sky = createNightSky(
      { width: 390, height: 826 },
      { left: 16, top: 580, width: 358, height: 150 }
    );

    expect(sky.path.filter((star) => sky.stars.includes(star))).not.toEqual([]);
  });

  it("should limit the dust on a very large screen", () => {
    const { dust } = createNightSky({ width: 3840, height: 2000 }, LAPTOP_SLOT);

    expect(dust).toHaveLength(800);
  });

  it("should leave the sky empty when it has no size", () => {
    const { stars, dust, specks, constellations } = createNightSky(
      { width: 0, height: 0 },
      { left: 0, top: 0, width: 0, height: 0 }
    );

    expect([stars, dust, specks, constellations]).toEqual([[], [], [], []]);
  });
});
