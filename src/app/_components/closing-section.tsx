import cn from "classnames";
import Link from "next/link";
import React from "react";
import type { Point } from "@/lib/nightSky";
import {
  FIELD_SIZE,
  FIELD_STARS,
  findStarNear,
  getNeighbours,
  getPlaceInField,
  type FieldStar,
} from "@/lib/starField";
import {
  FILLED_BUTTON_ON_ORANGE,
  OUTLINED_BUTTON_ON_ORANGE,
} from "./button-styles";
import { getMessageCount } from "./service-picker";

interface Props {
  readonly pickCount: number;
  readonly onReachOut: () => void;
  readonly reachOutRef: React.Ref<HTMLButtonElement>;
}

interface BandProps {
  readonly title: string;
  readonly text: string;
  readonly children: React.ReactNode;
}

interface Line {
  readonly from: Point;
  readonly to: Point;
}

interface TrailLine extends Line {
  readonly id: number;
}

const LONGEST_TRAIL = 16;
const FIRST_LINES = 3;

const starSizes = Array.from(new Set(FIELD_STARS.map(({ size }) => size)));

function useStarTrail() {
  const [trail, setTrail] = React.useState<readonly TrailLine[]>([]);
  const [pointerLine, setPointerLine] = React.useState<Line | null>(null);
  const lastStar = React.useRef<FieldStar | null>(null);
  const lineCount = React.useRef(0);

  function extendTrail(lines: readonly Line[]) {
    const added = lines.map((line) => ({ ...line, id: lineCount.current++ }));
    setTrail((shown) => [...shown, ...added].slice(-LONGEST_TRAIL));
  }

  function followPointer(event: React.PointerEvent<HTMLElement>) {
    const pointer = getPlaceInField(
      { x: event.clientX, y: event.clientY },
      event.currentTarget.getBoundingClientRect()
    );
    const star = findStarNear(pointer);
    setPointerLine(
      star && event.pointerType !== "touch" ? { from: pointer, to: star } : null
    );
    if (star && star !== lastStar.current) {
      extendTrail(
        lastStar.current
          ? [{ from: lastStar.current, to: star }]
          : getNeighbours(star, FIRST_LINES).map((to) => ({ from: star, to }))
      );
      lastStar.current = star;
    }
  }

  function forgetPointer() {
    lastStar.current = null;
    setPointerLine(null);
  }

  return {
    trail,
    pointerLine,
    pointerHandlers: {
      onPointerDown: followPointer,
      onPointerMove: followPointer,
      onPointerLeave: forgetPointer,
    },
  };
}

function getLinePath({ from, to }: Line) {
  return `M${from.x} ${from.y}L${to.x} ${to.y}`;
}

function getDotsPath(places: readonly Point[]) {
  return places.map(({ x, y }) => `M${x} ${y}h0`).join("");
}

const Stars = React.memo(function Stars() {
  return (
    <svg
      viewBox={`0 0 ${FIELD_SIZE.width} ${FIELD_SIZE.height}`}
      preserveAspectRatio="xMidYMid slice"
      className="closing-stars absolute inset-0 h-full w-full text-accent-1 print:hidden"
      stroke="currentColor"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {starSizes.map((size) => (
        <path
          key={size}
          d={getDotsPath(FIELD_STARS.filter((star) => star.size === size))}
          strokeWidth={size}
          className="opacity-60"
        />
      ))}
    </svg>
  );
});

function StarTrail({
  trail,
  pointerLine,
}: Pick<ReturnType<typeof useStarTrail>, "trail" | "pointerLine">) {
  return (
    <svg
      viewBox={`0 0 ${FIELD_SIZE.width} ${FIELD_SIZE.height}`}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full text-accent-1 motion-reduce:hidden print:hidden"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      {trail.map((line) => (
        <g key={line.id} className="animate-fade-trail">
          <path
            d={getLinePath(line)}
            pathLength="1"
            className="animate-draw-trail"
          />
          <path d={getDotsPath([line.from, line.to])} strokeWidth="8" />
        </g>
      ))}
      {pointerLine && (
        <path d={getLinePath(pointerLine)} className="opacity-70" />
      )}
    </svg>
  );
}

export function ClosingBand({ title, text, children }: BandProps) {
  const { trail, pointerLine, pointerHandlers } = useStarTrail();

  return (
    <section
      {...pointerHandlers}
      aria-labelledby="closing"
      className="relative overflow-hidden bg-emphasis py-20 text-accent-3"
    >
      <div className="closing-glow absolute inset-0 print:hidden" />
      <Stars />
      <StarTrail trail={trail} pointerLine={pointerLine} />
      <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2
          id="closing"
          className="mb-4 text-balance text-4xl font-bold md:text-5xl"
        >
          {title}
        </h2>
        <p className="mx-auto mb-8 max-w-2xl text-balance text-xl leading-relaxed">
          {text}
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          {children}
        </div>
      </div>
    </section>
  );
}

export function ClosingSection({ pickCount, onReachOut, reachOutRef }: Props) {
  const hasPicks = pickCount > 0;

  return (
    <ClosingBand
      title="Ready to scale your engineering team?"
      text="Let's discuss how to accelerate your growth and help you build the high-performing engineering organization you need."
    >
      <div
        className={cn(
          "flex items-center gap-3 rounded-full",
          hasPicks && "bg-accent-1 p-1 pl-5 sm:gap-5 sm:pl-7"
        )}
      >
        {hasPicks && (
          <span className="leading-tight sm:text-lg">
            {getMessageCount(pickCount)}
          </span>
        )}
        <button
          ref={reachOutRef}
          type="button"
          onClick={onReachOut}
          data-umami-event="Reach out"
          data-umami-event-location="Services"
          className={cn(
            FILLED_BUTTON_ON_ORANGE,
            "whitespace-nowrap py-4 text-lg",
            hasPicks ? "px-5 sm:px-8" : "px-8"
          )}
        >
          Reach out
        </button>
      </div>
      <Link
        href="/about"
        className={`${OUTLINED_BUTTON_ON_ORANGE} px-8 py-4 text-lg`}
      >
        About
      </Link>
    </ClosingBand>
  );
}
