import { describe, expect, it } from "vitest";
import {
  SKY_COLORS,
  type LetterStar,
  type NightSky,
  type Star,
} from "./nightSky";
import {
  FINISHED_INTRO_SECONDS,
  NightSkyMotion,
  type Line,
  type Pointer,
  type Scene,
  type ShownStar,
} from "./nightSkyMotion";

const FRAME = 1 / 60;
const { white, lightBlue, yellow } = SKY_COLORS;

function createStar(x: number, y: number, changes: Partial<Star> = {}): Star {
  return {
    x,
    y,
    home: { x, y },
    size: 2,
    color: white,
    rayLength: 0,
    depth: 1,
    twinkleSpeed: 1,
    twinkleStart: 0,
    glow: 0,
    ...changes,
  };
}

function createLetterStar(
  x: number,
  y: number,
  connectsAt: number
): LetterStar {
  return {
    ...createStar(x, y),
    start: { x: x + 100, y: y + 50 },
    settlesAt: 0,
    connectsAt,
  };
}

function createSky(changes: Partial<NightSky> = {}): NightSky {
  return {
    width: 1000,
    height: 500,
    clouds: [],
    specks: [],
    dust: [],
    stars: [],
    constellations: [],
    path: [],
    letters: [],
    ...changes,
  };
}

function createLetter(isClosed: boolean) {
  return {
    connectsAt: 1,
    isClosed,
    stars: [
      createLetterStar(100, 100, 1),
      createLetterStar(200, 100, 1.2),
      createLetterStar(200, 200, 1.4),
    ],
  };
}

function hoverOver(x: number, y: number): Pointer {
  return { x, y, isHovering: true, shownUntil: Infinity };
}

function play(
  motion: NightSkyMotion,
  from: number,
  to: number,
  pointer: Pointer | null = null
): Scene {
  let scene = motion.advance(from, 0, pointer);
  for (let now = from + FRAME; now <= to; now += FRAME) {
    scene = motion.advance(now, FRAME, pointer);
  }
  return scene;
}

function getTrail({ lines }: Scene, pointer: Pointer) {
  return lines.filter(
    ({ color, from }) => color === yellow && from !== pointer
  );
}

function getPointerLines({ lines }: Scene, pointer: Pointer) {
  return lines.filter(({ from }) => from === pointer);
}

function getFirstStar({ stars }: Scene) {
  return stars.at(0) as ShownStar;
}

describe("NightSkyMotion", () => {
  describe("letters", () => {
    it("should start the letter stars where they are scattered", () => {
      const motion = new NightSkyMotion(
        createSky({ letters: [createLetter(false)] })
      );

      const star = getFirstStar(motion.advance(0, 0, null));

      expect([star.x, star.y]).toEqual([200, 150]);
    });

    it("should bring the letter stars to their places", () => {
      const motion = new NightSkyMotion(
        createSky({ letters: [createLetter(false)] })
      );

      const star = getFirstStar(motion.advance(1, 0, null));

      expect([star.x, star.y]).toEqual([100, 100]);
    });

    it("should not draw a letter before its turn", () => {
      const motion = new NightSkyMotion(
        createSky({ letters: [createLetter(false)] })
      );

      expect(motion.advance(1, 0, null).lines).toEqual([]);
    });

    it("should draw a letter line by line", () => {
      const motion = new NightSkyMotion(
        createSky({ letters: [createLetter(false)] })
      );

      const { lines } = motion.advance(1.15, 0, null);

      expect(lines).toHaveLength(1);
      expect(lines.at(0)?.to.x).toBeCloseTo(150);
    });

    it("should leave the ends of an open letter apart", () => {
      const motion = new NightSkyMotion(
        createSky({ letters: [createLetter(false)] })
      );

      expect(motion.advance(3, 0, null).lines).toHaveLength(2);
    });

    it("should return to the first star of a closed letter", () => {
      const motion = new NightSkyMotion(
        createSky({ letters: [createLetter(true)] })
      );

      const lastLine = motion.advance(3, 0, null).lines.at(-1) as Line;

      expect([lastLine.to.x, lastLine.to.y]).toEqual([100, 100]);
    });

    it("should light up a letter star when its line arrives", () => {
      const motion = new NightSkyMotion(
        createSky({ letters: [createLetter(false)] })
      );

      const star = getFirstStar(motion.advance(1.225, 0, null));

      expect(star.color.map(Math.round)).toEqual(yellow);
    });

    it("should turn a letter star white again once it is connected", () => {
      const motion = new NightSkyMotion(
        createSky({ letters: [createLetter(false)] })
      );

      const star = getFirstStar(motion.advance(3, 0, null));

      expect(star.color.map(Math.round)).toEqual(white);
    });
  });

  describe("a held intro", () => {
    it("should keep the letter stars scattered while the intro is held", () => {
      const motion = new NightSkyMotion(
        createSky({ letters: [createLetter(false)] })
      );

      const scene = motion.advance(5, 0, null, 0);

      expect(getFirstStar(scene).x).toBe(200);
      expect(scene.lines).toEqual([]);
    });
  });

  describe("constellations", () => {
    const stars = [
      createStar(100, 100),
      createStar(200, 100),
      createStar(300, 100),
    ];

    it("should hide the constellations until the word is drawn", () => {
      const motion = new NightSkyMotion(
        createSky({ stars, constellations: [stars] })
      );

      const { lines } = motion.advance(2.4, 0, null);

      expect(lines.map(({ opacity }) => opacity)).toEqual([0, 0]);
    });

    it("should show the constellations once the intro is finished", () => {
      const motion = new NightSkyMotion(
        createSky({ stars, constellations: [stars] })
      );

      const { lines } = motion.advance(FINISHED_INTRO_SECONDS, 0, null);

      expect(lines.map(({ color, opacity }) => ({ color, opacity }))).toEqual([
        { color: lightBlue, opacity: 0.3 },
        { color: lightBlue, opacity: 0.3 },
      ]);
    });
  });

  describe("stars", () => {
    it("should let the stars twinkle", () => {
      const motion = new NightSkyMotion(
        createSky({ stars: [createStar(100, 100)] })
      );

      const bright = getFirstStar(motion.advance(Math.PI / 2, 0, null));
      const dim = getFirstStar(motion.advance((Math.PI * 3) / 2, 0, null));

      expect(bright.opacity).toBeGreaterThan(dim.opacity);
    });

    it("should let the dust twinkle", () => {
      const dust = {
        x: 10,
        y: 10,
        radius: 1,
        color: white,
        opacity: 1,
        depth: 0.5,
        twinkleSpeed: 1,
        twinkleStart: 0,
      };
      const motion = new NightSkyMotion(createSky({ dust: [dust] }));

      const bright = motion.advance(Math.PI / 2, 0, null).dust.at(0);
      const dim = motion.advance((Math.PI * 3) / 2, 0, null).dust.at(0);

      expect(bright?.opacity).toBeCloseTo(1);
      expect(dim?.opacity).toBeCloseTo(0.24);
    });

    it("should give a star with rays a wider halo", () => {
      const motion = new NightSkyMotion(
        createSky({
          stars: [
            createStar(100, 100),
            createStar(300, 100, { rayLength: 20 }),
          ],
        })
      );

      const [plain, withRays] = motion.advance(3, 0, null).stars;

      expect(withRays?.halo.radius).toBeGreaterThan(
        plain?.halo.radius as number
      );
      expect([plain?.rayLength, Number(withRays?.rayLength) > 0]).toEqual([
        0,
        true,
      ]);
    });
  });

  describe("pointer", () => {
    it("should show no light before the pointer arrives", () => {
      const motion = new NightSkyMotion(createSky());

      expect(motion.advance(3, FRAME, null).pointerLight).toBeNull();
    });

    it("should light up where the pointer is", () => {
      const light = play(
        new NightSkyMotion(createSky()),
        3,
        4,
        hoverOver(300, 200)
      ).pointerLight;

      expect([light?.x, light?.y]).toEqual([300, 200]);
      expect(light?.opacity).toBeGreaterThan(0.95);
    });

    it("should fade the light once the pointer is gone", () => {
      const motion = new NightSkyMotion(createSky());
      play(motion, 3, 4, hoverOver(300, 200));

      const { pointerLight } = play(motion, 4, 5, {
        ...hoverOver(300, 200),
        shownUntil: 4,
      });

      expect(pointerLight?.opacity).toBeLessThan(0.05);
    });

    it("should warm the stars near the pointer to yellow", () => {
      const motion = new NightSkyMotion(
        createSky({ stars: [createStar(300, 200)] })
      );

      const star = getFirstStar(play(motion, 3, 4, hoverOver(300, 200)));

      expect(star.color[2]).toBeLessThan(60);
    });

    it("should leave the stars far from the pointer white", () => {
      const motion = new NightSkyMotion(
        createSky({ stars: [createStar(900, 400)] })
      );

      const star = getFirstStar(play(motion, 3, 4, hoverOver(300, 200)));

      expect(star.color).toEqual(white);
    });

    it("should cool a star down after the pointer has gone", () => {
      const motion = new NightSkyMotion(
        createSky({ stars: [createStar(300, 200)] })
      );
      play(motion, 3, 4, hoverOver(300, 200));

      const star = getFirstStar(play(motion, 4, 9, null));

      expect(star.color[2]).toBeGreaterThan(250);
    });

    it("should lean the sky away from a pointer that hovers", () => {
      const { lean } = play(
        new NightSkyMotion(createSky()),
        3,
        6,
        hoverOver(1000, 500)
      );

      expect([lean.x, lean.y].map(Math.round)).toEqual([-13, -9]);
    });

    it("should not lean the sky under a finger", () => {
      const { lean } = play(new NightSkyMotion(createSky()), 3, 6, {
        x: 1000,
        y: 500,
        isHovering: false,
        shownUntil: 6,
      });

      expect(lean).toEqual({ x: 0, y: 0 });
    });
  });

  describe("trail", () => {
    const nearFirst = hoverOver(100, 110);
    const nearSecond = hoverOver(250, 110);

    function createSkyWithTwoStars(distance = 150) {
      return createSky({
        stars: [createStar(100, 100), createStar(100 + distance, 100)],
      });
    }

    it("should tie the pointer to the nearest star", () => {
      const scene = play(
        new NightSkyMotion(createSkyWithTwoStars()),
        3,
        4,
        nearFirst
      );

      const [line] = getPointerLines(scene, nearFirst);

      expect(Math.abs(Number(line?.to.x) - 100)).toBeLessThan(20);
    });

    it("should choose the nearer star when two are within reach", () => {
      const betweenBoth = hoverOver(155, 110);

      const scene = play(
        new NightSkyMotion(createSkyWithTwoStars(60)),
        3,
        4,
        betweenBoth
      );

      const [line] = getPointerLines(scene, betweenBoth);

      expect(Math.abs(Number(line?.to.x) - 160)).toBeLessThan(20);
    });

    it("should not tie the pointer to a star out of reach", () => {
      const farAway = hoverOver(500, 400);

      const scene = play(
        new NightSkyMotion(createSkyWithTwoStars()),
        3,
        4,
        farAway
      );

      expect(getPointerLines(scene, farAway)).toEqual([]);
    });

    it("should not tie the pointer to a star while the intro plays", () => {
      const scene = play(
        new NightSkyMotion(createSkyWithTwoStars()),
        0,
        2.5,
        nearFirst
      );

      expect(getPointerLines(scene, nearFirst)).toEqual([]);
    });

    it("should connect the stars that the pointer passes", () => {
      const motion = new NightSkyMotion(createSkyWithTwoStars());
      play(motion, 3, 4, nearFirst);

      const scene = play(motion, 4, 4.5, nearSecond);

      expect(getTrail(scene, nearSecond)).toHaveLength(1);
    });

    it("should keep a passed star yellow while its line shows", () => {
      const motion = new NightSkyMotion(createSkyWithTwoStars());
      play(motion, 3, 4, nearFirst);

      const star = getFirstStar(play(motion, 4, 5, nearSecond));

      expect(star.color[2]).toBeLessThan(60);
    });

    it("should draw the line gradually from the star passed first", () => {
      const motion = new NightSkyMotion(createSkyWithTwoStars());
      play(motion, 3, 4, nearFirst);

      const [line] = getTrail(
        play(motion, 4, 4 + FRAME, nearSecond),
        nearSecond
      );

      expect(line?.to.x).toBeLessThan(200);
    });

    it("should not connect stars that are far apart", () => {
      const motion = new NightSkyMotion(createSkyWithTwoStars(400));
      play(motion, 3, 4, nearFirst);

      const farStar = hoverOver(500, 110);

      expect(getTrail(play(motion, 4, 4.5, farStar), farStar)).toEqual([]);
    });

    it("should let the line fade away", () => {
      const motion = new NightSkyMotion(createSkyWithTwoStars());
      play(motion, 3, 4, nearFirst);
      play(motion, 4, 4.5, nearSecond);

      expect(getTrail(play(motion, 4.5, 8, nearSecond), nearSecond)).toEqual(
        []
      );
    });

    it("should start a new trail when the pointer comes back", () => {
      const motion = new NightSkyMotion(createSkyWithTwoStars());
      play(motion, 3, 4, nearFirst);
      play(motion, 4, 5, null);

      expect(getTrail(play(motion, 5, 5.5, nearSecond), nearSecond)).toEqual(
        []
      );
    });
  });

  describe("path to the word", () => {
    const FIRST_STAR = 0.17;
    const SECOND_STAR = 0.34;
    const START_OF_WORD = 0.5;
    const END_OF_WORD = 1;

    function createSkyWithPath() {
      return createSky({
        path: [createStar(500, 50), createStar(300, 50)],
        letters: [createLetter(false)],
      });
    }

    function scroll(
      motion: NightSkyMotion,
      { from, to, share }: { from: number; to: number; share: number },
      introAge?: number
    ): Scene {
      let scene = motion.advance(from, 0, null, introAge, share);
      for (let now = from + FRAME; now <= to; now += FRAME) {
        scene = motion.advance(now, FRAME, null, introAge, share);
      }
      return scene;
    }

    function getPath({ lines }: Scene) {
      return lines
        .filter(({ color }) => color === yellow)
        .map(({ from, to }) => [from.x, to.x].map((x) => Math.round(x / 50)));
    }

    it("should draw nothing before the visitor scrolls", () => {
      const motion = new NightSkyMotion(createSkyWithPath());

      expect(getPath(scroll(motion, { from: 3, to: 5, share: 0 }))).toEqual([]);
    });

    it("should light the first star when the visitor reaches it", () => {
      const motion = new NightSkyMotion(createSkyWithPath());

      const star = getFirstStar(
        scroll(motion, { from: 3, to: 4, share: FIRST_STAR })
      );

      expect(star.color[2]).toBeLessThan(60);
    });

    it("should draw a yellow line to the next star that the visitor reaches", () => {
      const motion = new NightSkyMotion(createSkyWithPath());

      const scene = scroll(motion, { from: 3, to: 4, share: SECOND_STAR });

      expect(getPath(scene).at(-1)).toEqual([10, 6]);
    });

    it("should lead the line to the first star of the word", () => {
      const motion = new NightSkyMotion(createSkyWithPath());

      const scene = scroll(motion, { from: 3, to: 4, share: START_OF_WORD });

      expect(getPath(scene).at(-1)).toEqual([6, 2]);
    });

    it("should draw the lines one after another when the visitor scrolls fast", () => {
      const motion = new NightSkyMotion(createSkyWithPath());

      const lineCounts = [3.1, 3.2, 3.4].map(
        (to) =>
          getPath(scroll(motion, { from: to - 0.1, to, share: END_OF_WORD }))
            .length
      );

      expect(lineCounts).toEqual([1, 2, 3]);
    });

    it("should light the letters when the visitor scrolls on", () => {
      const motion = new NightSkyMotion(createSkyWithPath());

      const { stars } = scroll(motion, { from: 3, to: 3.7, share: 1 });

      expect(stars.at(-1)?.color[2]).toBeLessThan(100);
    });

    it("should not light the letters before the visitor reaches them", () => {
      const motion = new NightSkyMotion(createSkyWithPath());

      const { stars } = scroll(motion, {
        from: 3,
        to: 3.7,
        share: START_OF_WORD,
      });

      expect(stars.at(-1)?.color[2]).toBeGreaterThan(250);
    });

    it("should not light a letter before the intro has drawn it", () => {
      const motion = new NightSkyMotion(createSkyWithPath());

      const { stars } = scroll(motion, { from: 3, to: 5, share: 1 }, 0.9);

      expect(stars.at(-1)?.color[2]).toBeGreaterThan(250);
    });

    it("should go back along the path when the visitor scrolls up", () => {
      const motion = new NightSkyMotion(createSkyWithPath());
      scroll(motion, { from: 3, to: 9, share: START_OF_WORD });

      const scene = scroll(motion, { from: 9, to: 9.5, share: FIRST_STAR });

      expect(getPath(scene)).toEqual([
        [2, 6],
        [6, 10],
      ]);
    });

    it("should let the path fade when the visitor stops", () => {
      const motion = new NightSkyMotion(createSkyWithPath());
      scroll(motion, { from: 3, to: 4, share: START_OF_WORD });

      const scene = scroll(motion, { from: 4, to: 8, share: START_OF_WORD });

      expect(getPath(scene)).toEqual([]);
    });

    it("should show a star once when it shines both in the sky and on the path", () => {
      const star = createStar(500, 50);
      const motion = new NightSkyMotion(
        createSky({ stars: [star], path: [star] })
      );

      expect(play(motion, 3, 4).stars).toHaveLength(1);
    });
  });

  describe("shooting stars", () => {
    it("should wait for the intro before the first shooting star", () => {
      const motion = new NightSkyMotion(createSky());

      expect(play(motion, 0, 4.9).shootingStar).toBeNull();
    });

    it("should let a star shoot down to the left", () => {
      const { shootingStar } = play(new NightSkyMotion(createSky()), 5, 5.5);

      const { from, to } = shootingStar as Line;

      expect(to.x).toBeLessThan(from.x);
      expect(to.y).toBeGreaterThan(from.y);
    });

    it("should end a shooting star within a second", () => {
      const motion = new NightSkyMotion(createSky());

      expect(play(motion, 5, 6.1).shootingStar).toBeNull();
    });

    it("should wait at least eight seconds for the next one", () => {
      const motion = new NightSkyMotion(createSky());
      play(motion, 5, 6.1);

      expect(motion.advance(13.8, FRAME, null).shootingStar).toBeNull();
    });

    it("should send another one after a while", () => {
      const motion = new NightSkyMotion(createSky());
      play(motion, 5, 6.1);

      expect(motion.advance(22, FRAME, null).shootingStar).not.toBeNull();
    });
  });
});
