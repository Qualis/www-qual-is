"use client";

import cn from "classnames";
import Link from "next/link";
import React from "react";
import { ContactModal } from "./modal/contact-modal";

type Point = readonly [x: number, y: number];
type BackgroundDot = readonly [x: number, y: number, radius: number];
type IntroTiming = React.CSSProperties & Record<`--${string}`, string>;

interface Letter {
  readonly dots: readonly Point[];
  readonly connectsAt: number;
  readonly isClosed: boolean;
}

const VIEW_BOX = { left: -35, top: -35, width: 390, height: 310 };

const LETTER_CONNECT_SECONDS = 0.6;
const SETTLE_INTERVAL_SECONDS = 0.014;
const INTRO_START_VISIBLE_RATIO = 0.3;

const SCATTER_AREA = { left: 15, top: 15, width: 290, height: 210 };
const HORIZONTAL_SCATTER_STEP = 0.56984;
const VERTICAL_SCATTER_STEP = 0.754878;

const POINTER_REACH = 80;
const POINTER_FADE_DISTANCE = 95;
const MAXIMUM_POINTER_LINKS = 5;

const BACKGROUND_LINES: readonly string[] = [
  "M100 60L65 12",
  "M130 60L212 15",
  "M170 140L145 185",
  "M240 60L275 8",
  "M12 25L5 75",
  "M65 12L158 6",
  "M212 15L158 6",
  "M275 8L315 85",
  "M8 125L312 115",
  "M25 45L115 155",
  "M175 165L185 232",
  "M245 45L285 175",
  "M265 210L225 225",
  "M125 45L265 210",
  "M175 35L312 165",
  "M5 75L245 45",
  "M175 165L225 225",
  "M15 180L35 215",
  "M35 215L75 228",
  "M310 25L245 45",
  "M295 235L285 175",
  "M308 195L312 165",
  "M118 235L145 185",
  "M145 185L185 232",
  "M225 225L265 210",
  "M22 165L65 175",
  "M12 220L308 220",
  "M12 25L25 45",
  "M310 25L315 85",
  "M75 228L115 155",
  "M118 235L295 235",
  "M5 75L22 165",
  "M312 115L312 165",
  "M125 45L175 35",
  "M15 180L65 175",
  "M185 232L225 225",
  "M285 175L308 195",
];

const BACKGROUND_DOTS: readonly BackgroundDot[] = [
  [12, 25, 2],
  [65, 12, 2.5],
  [158, 6, 2],
  [212, 15, 2.5],
  [275, 8, 2],
  [5, 75, 2.5],
  [315, 85, 2],
  [312, 115, 2.5],
  [15, 180, 2],
  [35, 215, 2.5],
  [75, 228, 2],
  [118, 235, 2.5],
  [185, 232, 2],
  [225, 225, 2.5],
  [295, 235, 2],
  [12, 220, 2.5],
  [308, 220, 2],
  [25, 45, 3],
  [310, 25, 3.5],
  [308, 195, 3],
  [125, 45, 3.5],
  [175, 35, 3],
  [245, 45, 3.5],
  [22, 165, 3],
  [312, 165, 3.5],
  [65, 175, 3],
  [285, 175, 3.5],
  [115, 155, 4],
  [145, 185, 4.5],
  [175, 165, 4],
  [265, 210, 4.5],
  [8, 125, 4],
];

const LETTERS: readonly Letter[] = [
  {
    connectsAt: 1.1,
    isClosed: false,
    dots: [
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
    dots: [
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
    dots: [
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

function getLetterPath({ dots, isClosed }: Letter) {
  const corners = dots.map(([x, y]) => `${x} ${y}`).join("L");
  return `M${corners}${isClosed ? "Z" : ""}`;
}

function getLetterDots({ dots, connectsAt, isClosed }: Letter) {
  const strokeCount = isClosed ? dots.length : dots.length - 1;
  return dots.map(([x, y], strokesBefore) => ({
    x,
    y,
    connectsAt:
      connectsAt + (LETTER_CONNECT_SECONDS * strokesBefore) / strokeCount,
  }));
}

function getScatteredPosition(order: number) {
  const { left, top, width, height } = SCATTER_AREA;
  return {
    x: left + width * ((order * HORIZONTAL_SCATTER_STEP) % 1),
    y: top + height * ((order * VERTICAL_SCATTER_STEP) % 1),
  };
}

const LETTER_DOTS = LETTERS.flatMap(getLetterDots).map((dot, index) => {
  const scattered = getScatteredPosition(index + 1);
  const timing: IntroTiming = {
    "--settle-x": `${Math.round(scattered.x - dot.x)}px`,
    "--settle-y": `${Math.round(scattered.y - dot.y)}px`,
    "--settle-at": `${(index * SETTLE_INTERVAL_SECONDS).toFixed(3)}s`,
    "--connect-at": `${dot.connectsAt.toFixed(3)}s`,
  };
  return { ...dot, timing };
});

const ALL_DOTS: readonly Point[] = [
  ...BACKGROUND_DOTS.map(([x, y]): Point => [x, y]),
  ...LETTERS.flatMap(({ dots }) => dots),
];

function getPointerPosition(event: React.PointerEvent<HTMLDivElement>): Point {
  const screen = event.currentTarget.getBoundingClientRect();
  const { left, top, width, height } = VIEW_BOX;
  return [
    left + ((event.clientX - screen.left) / screen.width) * width,
    top + ((event.clientY - screen.top) / screen.height) * height,
  ];
}

function getNearestDots([pointerX, pointerY]: Point) {
  return ALL_DOTS.map(([x, y]) => ({
    x,
    y,
    distance: Math.hypot(x - pointerX, y - pointerY),
  }))
    .filter(({ distance }) => distance < POINTER_REACH)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, MAXIMUM_POINTER_LINKS);
}

const backgroundNetwork = (
  <>
    <path
      d={BACKGROUND_LINES.join("")}
      stroke="currentColor"
      strokeWidth="1.5"
      className="opacity-15"
    />
    <g fill="currentColor" className="opacity-40">
      {BACKGROUND_DOTS.map(([x, y, radius]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={radius} />
      ))}
    </g>
  </>
);

const connectedLetters = (
  <>
    <g stroke="currentColor" strokeWidth="1.5" className="opacity-60">
      {LETTERS.map((letter) => (
        <path
          key={letter.connectsAt}
          d={getLetterPath(letter)}
          pathLength="1"
          className="hero-letter-line"
          style={{ "--connect-at": `${letter.connectsAt}s` } as IntroTiming}
        />
      ))}
    </g>
    <g fill="currentColor">
      {LETTER_DOTS.map(({ x, y, timing }) => (
        <circle
          key={`${x} ${y}`}
          cx={x}
          cy={y}
          r="5.75"
          className="hero-letter-dot"
          style={timing}
        />
      ))}
    </g>
  </>
);

interface PointerLinksProps {
  readonly pointer: Point;
  readonly isVisible: boolean;
}

function PointerLinks({ pointer, isVisible }: PointerLinksProps) {
  const [pointerX, pointerY] = pointer;
  return (
    <g
      className={cn(
        "hero-pointer-links transition-opacity duration-300",
        isVisible ? "opacity-100" : "opacity-0"
      )}
    >
      {getNearestDots(pointer).map(({ x, y, distance }) => (
        <line
          key={`${x} ${y}`}
          x1={pointerX}
          y1={pointerY}
          x2={x}
          y2={y}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeOpacity={1 - distance / POINTER_FADE_DISTANCE}
        />
      ))}
      <circle
        cx={pointerX}
        cy={pointerY}
        r="4.5"
        className="fill-highlight dark:fill-highlight-dark"
      />
    </g>
  );
}

function Constellation() {
  const [isIntroWaiting, setIsIntroWaiting] = React.useState(false);
  const [pointer, setPointer] = React.useState<Point | null>(null);
  const [isPointerOver, setIsPointerOver] = React.useState(false);

  function followPointer(event: React.PointerEvent<HTMLDivElement>) {
    setPointer(getPointerPosition(event));
    setIsPointerOver(true);
  }

  function releasePointer() {
    setIsPointerOver(false);
  }

  const playIntroOnceInView = React.useCallback((panel: HTMLDivElement) => {
    const observer = new IntersectionObserver(
      (entries) => {
        const isInView = entries.some(
          ({ intersectionRatio }) =>
            intersectionRatio >= INTRO_START_VISIBLE_RATIO
        );
        setIsIntroWaiting(!isInView);
        if (isInView) {
          observer.disconnect();
        }
      },
      { threshold: INTRO_START_VISIBLE_RATIO }
    );
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={playIntroOnceInView}
      onPointerDown={followPointer}
      onPointerMove={followPointer}
      onPointerLeave={releasePointer}
      className="bg-gradient-to-br from-primary/10 to-accent-3/10 dark:from-accent-1/10 dark:to-primary/10 rounded-2xl"
    >
      <svg
        key={isIntroWaiting ? "waiting" : "playing"}
        className={cn(
          "block w-full pointer-events-none text-primary dark:text-primary-dark",
          { "hero-intro-waiting": isIntroWaiting }
        )}
        viewBox={Object.values(VIEW_BOX).join(" ")}
        fill="none"
        aria-hidden="true"
      >
        {backgroundNetwork}
        {pointer && (
          <PointerLinks pointer={pointer} isVisible={isPointerOver} />
        )}
        {connectedLetters}
      </svg>
    </div>
  );
}

export function Hero() {
  const [isContactModalOpen, setIsContactModalOpen] = React.useState(false);

  function openContactModal() {
    setIsContactModalOpen(true);
  }

  function closeContactModal() {
    setIsContactModalOpen(false);
  }

  return (
    <>
      <section className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary dark:text-primary-dark leading-tight mb-6">
                Connecting the Dots:{" "}
                <span className="text-highlight dark:text-highlight-dark">
                  Decoding Complexity
                </span>{" "}
                with Code, People & Strategy
              </h1>

              <p className="text-xl md:text-2xl text-primary dark:text-primary-dark leading-relaxed mb-8">
                Need to scale your engineering capabilities and accelerate
                delivery? I help growing companies achieve faster deployments,
                build high-performing teams, and implement smart technology
                solutions that deliver measurable results.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={openContactModal}
                  data-umami-event="Reach out"
                  data-umami-event-location="Hero"
                  className="bg-primary hover:bg-highlight dark:hover:bg-highlight-dark hover:text-accent-3 border-2 border-primary text-white font-bold py-4 px-8 text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 text-center"
                >
                  Reach out →
                </button>

                <Link
                  href="/#services"
                  className="border-2 border-primary text-primary dark:text-primary-dark hover:bg-primary hover:text-white font-bold py-4 px-8 text-lg rounded-full transition-all duration-300 text-center"
                >
                  Services on offer
                </Link>
              </div>
            </div>

            <div className="lg:pl-12">
              <Constellation />
            </div>
          </div>
        </div>
      </section>

      <ContactModal isOpen={isContactModalOpen} onClose={closeContactModal} />
    </>
  );
}
