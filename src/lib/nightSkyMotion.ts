import {
  createRandom,
  getDistance,
  getPointBetween,
  LETTER_CONNECT_SECONDS,
  mixColors,
  SKY_COLORS,
  type Color,
  type Dot,
  type Letter,
  type LetterStar,
  type NightSky,
  type Point,
  type Star,
} from "./nightSky";

export interface Pointer extends Point {
  readonly isHovering: boolean;
  readonly shownUntil: number;
}

export interface Line {
  readonly from: Point;
  readonly to: Point;
  readonly color: Color;
  readonly opacity: number;
  readonly width: number;
}

export interface ShownStar extends Dot {
  readonly halo: Dot;
  readonly rayLength: number;
}

export interface Scene {
  readonly lean: Point;
  readonly dust: readonly Dot[];
  readonly lines: readonly Line[];
  readonly stars: readonly ShownStar[];
  readonly pointerLight: ShownStar | null;
  readonly shootingStar: Line | null;
}

interface Step {
  readonly from: Star;
  readonly to: Star;
  readonly isDrawn: boolean;
  readonly opensAt: number;
  readonly seconds: number;
}

interface TrailLine {
  readonly from: Star;
  readonly to: Star;
  readonly startedAt: number;
}

interface ShootingStar {
  readonly from: Point;
  readonly to: Point;
  readonly startedAt: number;
}

export const FINISHED_INTRO_SECONDS = 8;

const { white, lightBlue, secondaryBlue, yellow } = SKY_COLORS;

const SHOOTING_STAR_SEED = 7;
const FIRST_SHOOTING_STAR_AT = 5;
const SHOOTING_STAR_SECONDS = 0.95;
const SHOOTING_STAR_TAIL = 0.38;

const SETTLE_SECONDS = 0.9;
const LIGHT_UP_SECONDS = 0.45;
const CONSTELLATIONS_START_AT = 2.4;
const CONSTELLATION_INTERVAL_SECONDS = 0.35;
const CONSTELLATION_FADE_SECONDS = 1.2;

const POINTER_STRENGTH_SPEED = 9;
const GLOW_SPEED = { up: 14, down: 1.8 };
const GLOW_REACH = { star: 140, letterStar: 120 };
const LEAN_SPEED = 2.2;
const LARGEST_LEAN = { x: 26, y: 18 };
const DRIFT = 2.5;

const TRAIL_STARTS_AT = 2.6;
const TRAIL_SECONDS = 3.2;
const TRAIL_FADE_SECONDS = 1.6;
const TRAIL_DRAW_SECONDS = 0.25;
const TRAIL_POINTER_REACH = 90;
const LONGEST_TRAIL_LINE = 210;

const PATH_STEP_SECONDS = 0.16;
const LETTER_STEP_SECONDS = 0.055;

function limitToShare(value: number) {
  return Math.max(0, Math.min(1, value));
}

function slowDown(share: number) {
  return 1 - (1 - share) ** 3;
}

function approach(from: number, to: number, share: number) {
  return from + (to - from) * Math.min(1, share);
}

function getLetterLines(
  { stars, connectsAt, isClosed }: Letter,
  introAge: number
) {
  const ends = isClosed
    ? [...stars.slice(1), ...stars.slice(0, 1)]
    : stars.slice(1);
  const drawnLines =
    limitToShare((introAge - connectsAt) / LETTER_CONNECT_SECONDS) *
    ends.length;

  return ends.flatMap((end, order): Line[] => {
    const start = stars.at(order) as LetterStar;
    const glow = Math.min(start.glow, end.glow);
    return order < drawnLines
      ? [
          {
            from: start,
            to: getPointBetween(start, end, Math.min(1, drawnLines - order)),
            color: mixColors(lightBlue, yellow, glow),
            opacity: 0.36 + glow * 0.5,
            width: 1.1,
          },
        ]
      : [];
  });
}

function showStar(star: Star, now: number): ShownStar {
  const { x, y, size, glow, rayLength } = star;
  const brightness =
    0.85 + 0.15 * Math.sin(now * star.twinkleSpeed + star.twinkleStart);
  const hasRays = rayLength > 0;
  return {
    x,
    y,
    color: mixColors(star.color, yellow, glow),
    radius: size * (1 + (hasRays ? 0.45 : 0) + glow * 0.5),
    opacity: 0.92 * brightness,
    rayLength: rayLength * brightness * (1 + glow * 0.4),
    halo: {
      x,
      y,
      color: mixColors(secondaryBlue, yellow, glow),
      radius: size * (hasRays ? 9 : 4.5 + glow * 3),
      opacity: hasRays ? 0.34 * brightness : 0.3 + glow * 0.25,
    },
  };
}

function showLetterStar(
  star: LetterStar,
  now: number,
  introAge: number
): ShownStar {
  const { x, y, size, rayLength } = star;
  const brightness =
    0.9 + 0.1 * Math.sin(now * star.twinkleSpeed + star.twinkleStart);
  const flash = Math.sin(
    limitToShare((introAge - star.connectsAt) / LIGHT_UP_SECONDS) * Math.PI
  );
  const glow = Math.max(star.glow, flash);
  return {
    x,
    y,
    rayLength,
    color: mixColors(star.color, yellow, glow),
    radius: size * (1 + flash * 0.6 + glow * 0.15),
    opacity: 0.35 + 0.65 * getSettledShare(star, introAge),
    halo: {
      x,
      y,
      color: mixColors(secondaryBlue, yellow, glow),
      radius: size * (5 + glow * 2),
      opacity: (0.36 + glow * 0.3) * brightness,
    },
  };
}

function getSettledShare({ settlesAt }: LetterStar, introAge: number) {
  return slowDown(limitToShare((introAge - settlesAt) / SETTLE_SECONDS));
}

function getSteps(
  path: readonly Star[],
  letterStars: readonly LetterStar[]
): readonly Step[] {
  const pathEnd = letterStars.slice(0, 1);
  return [
    ...[...path, ...pathEnd].map((to, order, stars) => ({
      from: stars.at(Math.max(0, order - 1)) as Star,
      to,
      isDrawn: true,
      opensAt: 0,
      seconds: PATH_STEP_SECONDS,
    })),
    ...letterStars.map((to) => ({
      from: to,
      to,
      isDrawn: false,
      opensAt: to.connectsAt,
      seconds: LETTER_STEP_SECONDS,
    })),
  ];
}

export class NightSkyMotion {
  private readonly random = createRandom(SHOOTING_STAR_SEED);
  private readonly letterStars: readonly LetterStar[];
  private readonly skyStars: readonly Star[];
  private readonly allStars: readonly Star[];
  private readonly steps: readonly Step[];
  private lean: Point = { x: 0, y: 0 };
  private pointerStrength = 0;
  private trail: readonly TrailLine[] = [];
  private lastLitStar: Star | null = null;
  private stepsTaken = 0;
  private nextStepAt = 0;
  private shootingStar: ShootingStar | null = null;
  private nextShootingStarAt = FIRST_SHOOTING_STAR_AT;

  constructor(private readonly sky: NightSky) {
    this.letterStars = sky.letters.flatMap(({ stars }) => stars);
    this.skyStars = [...new Set([...sky.stars, ...sky.path])];
    this.allStars = [...this.skyStars, ...this.letterStars];
    this.steps = getSteps(sky.path, this.letterStars);
  }

  advance(
    now: number,
    elapsed: number,
    pointer: Pointer | null,
    introAge: number = now,
    scrolledShare: number = 0
  ): Scene {
    this.updatePointerStrength(now, elapsed, pointer);
    this.leanAwayFrom(pointer, elapsed);
    this.moveStars(now, introAge);
    this.warmStars(pointer, elapsed);

    const pointerLines = this.followPointer(now, introAge, pointer);
    this.followScroll(now, introAge, scrolledShare);
    const trailLines = this.getTrailLines(now);

    return {
      lean: this.lean,
      dust: this.getDust(now),
      lines: [
        ...this.getConstellationLines(introAge),
        ...pointerLines,
        ...trailLines,
        ...this.sky.letters.flatMap((letter) =>
          getLetterLines(letter, introAge)
        ),
      ],
      stars: [
        ...this.skyStars.map((star) => showStar(star, now)),
        ...this.letterStars.map((star) => showLetterStar(star, now, introAge)),
      ],
      pointerLight: pointer && this.getPointerLight(pointer),
      shootingStar: this.getShootingStar(now),
    };
  }

  private updatePointerStrength(
    now: number,
    elapsed: number,
    pointer: Pointer | null
  ) {
    const isShown = pointer !== null && now < pointer.shownUntil;
    this.pointerStrength = approach(
      this.pointerStrength,
      isShown ? 1 : 0,
      elapsed * POINTER_STRENGTH_SPEED
    );
  }

  private leanAwayFrom(pointer: Pointer | null, elapsed: number) {
    const target = pointer?.isHovering
      ? {
          x: (0.5 - pointer.x / this.sky.width) * LARGEST_LEAN.x,
          y: (0.5 - pointer.y / this.sky.height) * LARGEST_LEAN.y,
        }
      : { x: 0, y: 0 };
    const share = elapsed * LEAN_SPEED;
    this.lean = {
      x: approach(this.lean.x, target.x, share),
      y: approach(this.lean.y, target.y, share),
    };
  }

  private moveStars(now: number, introAge: number) {
    this.skyStars.forEach((star) => {
      star.x =
        star.home.x +
        this.lean.x * star.depth +
        Math.sin(now * 0.2 + star.twinkleStart) * DRIFT;
      star.y =
        star.home.y +
        this.lean.y * star.depth +
        Math.cos(now * 0.17 + star.twinkleStart) * DRIFT;
    });
    this.letterStars.forEach((star) => {
      const { x, y } = getPointBetween(
        star.start,
        star.home,
        getSettledShare(star, introAge)
      );
      star.x = x + this.lean.x * star.depth;
      star.y = y + this.lean.y * star.depth;
    });
  }

  private warmStars(pointer: Pointer | null, elapsed: number) {
    const warm = (star: Star, reach: number) => {
      const target = pointer
        ? limitToShare((1 - getDistance(pointer, star) / reach) * 1.5) *
          this.pointerStrength
        : 0;
      const speed = target > star.glow ? GLOW_SPEED.up : GLOW_SPEED.down;
      star.glow = approach(star.glow, target, elapsed * speed);
    };
    this.skyStars.forEach((star) => warm(star, GLOW_REACH.star));
    this.letterStars.forEach((star) => warm(star, GLOW_REACH.letterStar));
  }

  private findStarNear(pointer: Pointer) {
    return this.allStars
      .map((star) => ({ star, distance: getDistance(pointer, star) }))
      .filter(({ distance }) => distance < TRAIL_POINTER_REACH)
      .sort((a, b) => a.distance - b.distance)[0];
  }

  private followPointer(
    now: number,
    introAge: number,
    pointer: Pointer | null
  ): readonly Line[] {
    if (this.pointerStrength < 0.05) {
      this.lastLitStar = null;
    }
    const nearest =
      pointer && this.pointerStrength > 0.3 && introAge > TRAIL_STARTS_AT
        ? this.findStarNear(pointer)
        : undefined;
    if (!pointer || !nearest) {
      return [];
    }
    this.extendTrail(nearest.star, now);
    return [
      {
        from: pointer,
        to: nearest.star,
        color: yellow,
        opacity: (1 - nearest.distance / 110) * this.pointerStrength * 0.9,
        width: 1.5,
      },
    ];
  }

  private extendTrail(star: Star, now: number) {
    const previous = this.lastLitStar;
    if (
      previous &&
      previous !== star &&
      getDistance(previous, star) < LONGEST_TRAIL_LINE
    ) {
      this.trail = [
        ...this.trail,
        { from: previous, to: star, startedAt: now },
      ];
    }
    this.lastLitStar = star;
  }

  private countStepsTo(scrolledShare: number) {
    const stepsInWord = this.letterStars.length;
    const stepsToWord = this.steps.length - stepsInWord;
    return Math.floor(
      limitToShare(scrolledShare * 2) * stepsToWord +
        limitToShare(scrolledShare * 2 - 1) * stepsInWord
    );
  }

  private followScroll(now: number, introAge: number, scrolledShare: number) {
    const direction = Math.sign(
      this.countStepsTo(scrolledShare) - this.stepsTaken
    );
    const isGoingBack = direction < 0;
    const step = this.steps.at(this.stepsTaken - (isGoingBack ? 1 : 0));
    if (
      !step ||
      direction === 0 ||
      now < this.nextStepAt ||
      introAge < step.opensAt
    ) {
      return;
    }
    this.stepsTaken += direction;
    this.nextStepAt = now + step.seconds;
    const [from, to] = isGoingBack
      ? [step.to, step.from]
      : [step.from, step.to];
    if (step.isDrawn) {
      this.trail = [...this.trail, { from, to, startedAt: now }];
    } else {
      to.glow = 1;
    }
  }

  private getTrailLines(now: number): readonly Line[] {
    this.trail = this.trail.filter(
      ({ startedAt }) => now - startedAt < TRAIL_SECONDS
    );
    return this.trail.map(({ from, to, startedAt }) => {
      const age = now - startedAt;
      const drawnShare = slowDown(limitToShare(age / TRAIL_DRAW_SECONDS));
      const strength = limitToShare((TRAIL_SECONDS - age) / TRAIL_FADE_SECONDS);
      from.glow = Math.max(from.glow, strength * 0.95);
      to.glow = Math.max(to.glow, drawnShare === 1 ? strength * 0.95 : 0);
      return {
        from,
        to: getPointBetween(from, to, drawnShare),
        color: yellow,
        opacity: 0.85 * strength,
        width: 1.5,
      };
    });
  }

  private getConstellationLines(introAge: number): readonly Line[] {
    return this.sky.constellations.flatMap((stars, order) => {
      const startsAt =
        CONSTELLATIONS_START_AT + order * CONSTELLATION_INTERVAL_SECONDS;
      const shownShare = limitToShare(
        (introAge - startsAt) / CONSTELLATION_FADE_SECONDS
      );
      return stars.slice(1).map((to, linesBefore) => ({
        from: stars.at(linesBefore) as Star,
        to,
        color: lightBlue,
        opacity: 0.3 * shownShare,
        width: 1,
      }));
    });
  }

  private getDust(now: number): readonly Dot[] {
    return this.sky.dust.map((star) => ({
      x: star.x + this.lean.x * star.depth,
      y: star.y + this.lean.y * star.depth,
      radius: star.radius,
      color: star.color,
      opacity:
        star.opacity *
        (0.62 + 0.38 * Math.sin(now * star.twinkleSpeed + star.twinkleStart)),
    }));
  }

  private getPointerLight({ x, y }: Pointer): ShownStar {
    return {
      x,
      y,
      radius: 3.5,
      color: yellow,
      opacity: this.pointerStrength,
      rayLength: 0,
      halo: {
        x,
        y,
        radius: 22,
        color: yellow,
        opacity: 0.35 * this.pointerStrength,
      },
    };
  }

  private getShootingStar(now: number): Line | null {
    if (!this.shootingStar && now > this.nextShootingStarAt) {
      this.shootingStar = this.launchShootingStar(now);
    }
    if (!this.shootingStar) {
      return null;
    }
    const { from, to, startedAt } = this.shootingStar;
    const share = (now - startedAt) / SHOOTING_STAR_SECONDS;
    if (share >= 1) {
      this.shootingStar = null;
      this.nextShootingStarAt = now + 8 + this.random() * 7;
      return null;
    }
    const head = slowDown(share);
    return {
      from: getPointBetween(from, to, Math.max(0, head - SHOOTING_STAR_TAIL)),
      to: getPointBetween(from, to, head),
      color: white,
      opacity: 0.85 * Math.sin(share * Math.PI),
      width: 1.6,
    };
  }

  private launchShootingStar(now: number): ShootingStar {
    const from = {
      x: this.sky.width * (0.62 + this.random() * 0.3),
      y: this.sky.height * (0.04 + this.random() * 0.16),
    };
    return {
      from,
      to: {
        x: from.x - 260 - this.random() * 160,
        y: from.y + 150 + this.random() * 70,
      },
      startedAt: now,
    };
  }
}
