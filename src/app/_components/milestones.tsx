"use client";

import cn from "classnames";
import Link from "next/link";
import React from "react";

interface Milestone {
  readonly workingDays: number;
  readonly result: string;
}

interface Pace {
  readonly daysAWeek: number;
  readonly label: string;
  readonly meaning: string;
}

type PictureStyle = React.CSSProperties &
  Partial<Record<"--along" | "--card" | "--reached-at", number | string>>;

const WEEKS_ON_LINE = 26;
const WEEKS = Array.from({ length: WEEKS_ON_LINE + 1 }, (_, week) => week);
const WORKING_DAYS_DRAWN_PER_SECOND = 10;
const DRAWING_START_MARGIN = "0px 0px -30% 0px";

const LAST_MILESTONE: Milestone = {
  workingDays: 26,
  result:
    "Results against the baseline, work handed to your team, and a recommendation on what happens next",
};

const MILESTONES: readonly Milestone[] = [
  { workingDays: 4, result: "A list of urgent risks, each with an owner" },
  {
    workingDays: 8,
    result:
      "A written assessment with three priorities, and a baseline to measure against",
  },
  {
    workingDays: 16,
    result:
      "The big decision made, a plan for the next quarter, and one improvement finished",
  },
  LAST_MILESTONE,
];

const TWO_DAYS_A_WEEK: Pace = {
  daysAWeek: 2,
  label: "2 days",
  meaning:
    "26 working days in 13 weeks, with meetings included and holidays not counted.",
};

const PACES: readonly Pace[] = [
  {
    daysAWeek: 1,
    label: "1 day",
    meaning: "The same 26 working days, spread over half a year.",
  },
  TWO_DAYS_A_WEEK,
  {
    daysAWeek: 3,
    label: "3 days",
    meaning:
      "The same 26 working days in 9 weeks. This only works if your team has the time to answer questions at that pace.",
  },
];

function getWeek({ workingDays }: Milestone, { daysAWeek }: Pace) {
  return Math.ceil(workingDays / daysAWeek);
}

function getReachedAt({ workingDays }: Milestone) {
  return `${workingDays / WORKING_DAYS_DRAWN_PER_SECOND}s`;
}

interface WeekLineProps {
  readonly lineColor: string;
  readonly dotColor: string;
}

function WeekLine({ lineColor, dotColor }: WeekLineProps) {
  return (
    <div
      className={cn(
        "absolute -left-px top-0 flex h-full w-0.5 flex-col items-center justify-between wide:-top-px wide:left-0 wide:h-0.5 wide:w-full wide:flex-row",
        lineColor
      )}
    >
      {WEEKS.map((week) => (
        <span
          key={week}
          className={cn(
            "-m-1 h-2 w-2 shrink-0 rounded-full border-2 first:-m-1.5 first:h-3 first:w-3",
            dotColor
          )}
        />
      ))}
    </div>
  );
}

interface MarkProps {
  readonly milestone: Milestone;
  readonly order: number;
  readonly week: number;
}

function Mark({ milestone, order, week }: MarkProps) {
  return (
    <div
      className="milestones-mark"
      style={
        {
          "--along": week / WEEKS_ON_LINE,
          "--card": (order + 0.5) / MILESTONES.length,
          "--reached-at": getReachedAt(milestone),
        } as PictureStyle
      }
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="milestones-lit milestones-link absolute inset-0 h-full w-full overflow-visible text-primary forced-colors:!text-[CanvasText] [--undrawn:inset(-1rem_100%_-1rem_-1rem)] [clip-path:inset(-1rem)] wide:[--undrawn:inset(-1rem_-1rem_100%_-1rem)] dark:text-primary-dark"
      >
        <g className="[transform:matrix(0,1,1,0,0,0)] wide:[transform:none]">
          <path
            d="M0 0C0 60 100 40 100 100"
            vectorEffect="non-scaling-stroke"
            className="[transform:translateX(calc(var(--along)*100px))_scaleX(calc(var(--card)_-_var(--along)))]"
          />
        </g>
      </svg>
      <span className="milestones-lit milestones-stop absolute left-0 top-[calc(var(--along)*100%)] -m-2.5 h-5 w-5 rounded-full border-[3px] border-primary bg-highlight wide:left-[calc(var(--along)*100%)] wide:top-0 forced-colors:!bg-[Highlight] dark:border-primary-dark dark:bg-highlight-dark" />
    </div>
  );
}

export function Milestones() {
  const [pace, setPace] = React.useState(TWO_DAYS_A_WEEK);
  const [isDrawingHeld, setIsDrawingHeld] = React.useState(false);

  const drawOnceInView = React.useCallback((board: HTMLDivElement) => {
    const observer = new IntersectionObserver(
      (entries) => {
        const isInView = entries.some(({ isIntersecting }) => isIntersecting);
        setIsDrawingHeld(!isInView);
        if (isInView) {
          observer.disconnect();
        }
      },
      { rootMargin: DRAWING_START_MARGIN }
    );
    observer.observe(board);
    return () => observer.disconnect();
  }, []);

  function choosePace(chosenPace: Pace) {
    setPace(chosenPace);
    setIsDrawingHeld(false);
  }

  return (
    <section className="py-12">
      <div className="mx-auto max-w-7xl px-4 text-center text-accent-3 sm:px-6 lg:px-8 dark:text-accent-1">
        <h2 className="mb-6 text-balance text-3xl font-bold text-primary md:text-4xl dark:text-primary-dark">
          What you get, and when
        </h2>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4 unscripted:hidden">
          <p id="days-a-week" className="text-lg">
            How many days a week?
          </p>
          <div
            role="group"
            aria-labelledby="days-a-week"
            className="inline-flex flex-wrap justify-center rounded-[1.625rem] border-2 border-primary dark:border-primary-dark"
          >
            {PACES.map((option) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={option === pace}
                onClick={() => choosePace(option)}
                className={cn(
                  "min-h-11 rounded-full px-5 font-semibold outline-offset-2 outline-primary focus-visible:outline focus-visible:outline-2 motion-safe:transition-colors dark:outline-primary-dark",
                  option === pace
                    ? "bg-primary text-accent-1 forced-colors:!bg-[Highlight] forced-colors:forced-color-adjust-none forced-colors:text-[HighlightText]"
                    : "text-primary hover:bg-primary/10 dark:text-primary-dark"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <p
          role="status"
          className="mx-auto mb-6 mt-4 min-h-[3lh] max-w-[36rem] text-balance sm:mb-8 sm:min-h-[2lh] lg:min-h-[1lh] lg:max-w-none"
        >
          {pace.meaning}
        </p>
        <div className="[container:weeks/inline-size]">
          <div
            ref={drawOnceInView}
            className={cn(
              "mx-auto grid max-w-6xl grid-cols-[3.25rem_minmax(0,1fr)] text-left wide:grid-cols-2",
              { "milestones-waiting": isDrawingHeld }
            )}
          >
            <span
              aria-hidden="true"
              className="col-span-2 mb-4 text-sm wide:col-span-1"
            >
              Start
            </span>
            <span
              aria-hidden="true"
              className="order-last col-span-2 mt-4 text-sm wide:order-none wide:col-span-1 wide:mb-4 wide:mt-0 wide:justify-self-end"
            >
              Week 26
            </span>
            <div
              aria-hidden="true"
              className="relative ml-2.5 wide:col-span-2 wide:ml-0 wide:h-28"
            >
              <WeekLine
                lineColor="bg-primary/20 dark:bg-primary-dark/30 forced-colors:!bg-[GrayText]"
                dotColor="border-primary/30 bg-accent-1 dark:border-primary-dark/40 dark:bg-accent-3"
              />
              <div
                className="milestones-lit milestones-progress absolute inset-0 [--unlit:calc(100%-var(--along)*var(--drawn,1)*100%)] [clip-path:inset(-1rem_-1rem_var(--unlit)_-1rem)] wide:[clip-path:inset(-1rem_var(--unlit)_-1rem_-1rem)]"
                style={
                  {
                    "--along": getWeek(LAST_MILESTONE, pace) / WEEKS_ON_LINE,
                    "--reached-at": getReachedAt(LAST_MILESTONE),
                  } as PictureStyle
                }
              >
                <WeekLine
                  lineColor="bg-primary dark:bg-primary-dark forced-colors:!bg-[CanvasText]"
                  dotColor="border-primary bg-primary dark:border-primary-dark dark:bg-primary-dark"
                />
              </div>
              {MILESTONES.map((milestone, order) => (
                <Mark
                  key={milestone.result}
                  milestone={milestone}
                  order={order}
                  week={getWeek(milestone, pace)}
                />
              ))}
            </div>
            <ol className="grid auto-rows-fr wide:col-span-2 wide:auto-rows-auto wide:grid-cols-4">
              {MILESTONES.map((milestone) => (
                <li
                  key={milestone.result}
                  className="py-1.5 wide:px-1.5 wide:py-0"
                  style={
                    {
                      "--reached-at": getReachedAt(milestone),
                    } as PictureStyle
                  }
                >
                  <div className="relative flex h-full flex-col justify-center rounded-xl border-2 border-primary/20 bg-accent-1 px-3 py-2.5 text-[0.9375rem] leading-snug shadow-sm [overflow-wrap:anywhere] wide:justify-start wide:p-4 wide:text-base wide:leading-snug dark:border-primary-dark/30 dark:bg-accent-3">
                    <span className="milestones-lit milestones-outline pointer-events-none absolute -inset-0.5 rounded-xl border-2 border-primary dark:border-primary-dark">
                      <span className="absolute -left-px top-1/2 -m-1.5 h-3 w-3 rounded-full border-2 border-primary bg-primary wide:-top-px wide:left-1/2 dark:border-primary-dark dark:bg-primary-dark" />
                    </span>
                    <strong className="mb-1 text-lg text-primary dark:text-primary-dark">
                      {`By week ${getWeek(milestone, pace)}`}
                    </strong>
                    <p>{milestone.result}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <Link
          href="/posts/fractional-cto-first-90-days"
          className="mt-8 inline-block text-lg text-primary underline underline-offset-4 dark:text-primary-dark"
        >
          What to expect in the first 90 days
        </Link>
      </div>
    </section>
  );
}
