"use client";

import cn from "classnames";
import React from "react";
import { flushSync } from "react-dom";
import { getConnectionPath, type Point } from "@/lib/connectionPath";
import { glideTo } from "@/lib/glide";
import { FILLED_BUTTON } from "./button-styles";
import {
  challenges,
  type Challenge,
  type ChallengeId,
  type Problem,
} from "./challenges";

type ConnectionKind = "main" | "other";
type DotPositions = ReadonlyMap<string, Point>;

interface Connection {
  readonly problem: string;
  readonly service: ChallengeId;
  readonly kind: ConnectionKind;
}

const NOTHING: readonly string[] = [];
const EXAMPLE = challenges
  .flatMap(({ problems }) => problems.map(({ text }) => text))
  .slice(0, 1);
const EXAMPLE_MILLISECONDS = 2800;
const TOUCH_SCREEN = "(hover: none), (pointer: coarse)";
const COLUMNS =
  "roomy:grid roomy:grid-cols-[minmax(0,5fr)_minmax(5rem,2.4fr)_minmax(0,8fr)]";
const TINT =
  "bg-accent-2 dark:bg-accent-3 dark:bg-gradient-to-r dark:from-primary-dark/25 dark:to-primary-dark/25";

function getConnections(picks: readonly string[]): readonly Connection[] {
  return challenges.flatMap(({ id, problems }) =>
    problems
      .filter(({ text }) => picks.includes(text))
      .flatMap(({ text, alsoHelps }): Connection[] => [
        { problem: text, service: id, kind: "main" },
        ...(alsoHelps
          ? [{ problem: text, service: alsoHelps, kind: "other" } as const]
          : []),
      ])
  );
}

function getConnectionKind(
  connections: readonly Connection[],
  service: ChallengeId
): ConnectionKind | undefined {
  const kinds = connections
    .filter((connection) => connection.service === service)
    .map(({ kind }) => kind);
  return kinds.includes("main") ? "main" : kinds.at(0);
}

function measureDots(picker: HTMLElement): DotPositions {
  const { left, top } = picker.getBoundingClientRect();
  return new Map(
    Array.from(
      picker.querySelectorAll<HTMLElement>("[data-dot]"),
      (dot): [string, Point] => {
        const box = dot.getBoundingClientRect();
        return [
          dot.dataset.dot as string,
          [box.left + box.width / 2 - left, box.top + box.height / 2 - top],
        ];
      }
    )
  );
}

function centreRestingTitles(picker: HTMLElement) {
  picker
    .querySelectorAll<HTMLElement>("[data-answer]")
    .forEach((answer) =>
      answer.parentElement?.style.setProperty(
        "--resting-title",
        `${answer.offsetHeight / 2}px`
      )
    );
}

function findProblemInMiddle(list: HTMLElement) {
  const middle = window.innerHeight / 2;
  const isPassed = list.getBoundingClientRect().bottom < middle;
  const reached = Array.from(
    list.querySelectorAll<HTMLElement>("[data-problem]")
  ).filter((problem) => problem.getBoundingClientRect().top <= middle);
  return isPassed ? null : (reached.at(-1)?.dataset.problem ?? null);
}

export function getMessageCount(count: number) {
  return `${count} ${count === 1 ? "pick" : "picks"} in your message`;
}

function getAnnouncement({ title }: Challenge, { alsoHelps }: Problem) {
  const other = challenges.find(({ id }) => id === alsoHelps);
  return `Service: ${title}.${other ? ` Also: ${other.title}.` : ""}`;
}

interface LinesProps {
  readonly connections: readonly Connection[];
  readonly dots: DotPositions;
}

function Lines({ connections, dots }: LinesProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-emphasis print:hidden"
    >
      {connections.map(({ problem, service, kind }) => {
        const start = dots.get(problem);
        const end = dots.get(service);
        return (
          start &&
          end && (
            <g
              key={`${problem} ${service}`}
              className={kind === "other" ? "hidden roomy:inline" : undefined}
            >
              <path
                d={getConnectionPath(start, end)}
                pathLength="1"
                strokeWidth={kind === "main" ? 3.5 : 1.75}
                className="motion-safe:animate-[connect-dots_0.5s_cubic-bezier(0.45,0.05,0.3,1)]"
              />
              <circle
                cx={end[0]}
                cy={end[1]}
                r={kind === "main" ? 6.5 : 4.75}
                fill="currentColor"
                stroke="none"
                className="[transform-box:fill-box] [transform-origin:center] motion-safe:animate-reach-dot"
              />
            </g>
          )
        );
      })}
    </svg>
  );
}

interface ProblemButtonProps {
  readonly text: string;
  readonly isPicked: boolean;
  readonly isHighlighted: boolean;
  readonly isDimmed: boolean;
  readonly onLook: (problems: readonly string[]) => void;
  readonly onPick: (button: HTMLButtonElement) => void;
}

function ProblemButton({
  text,
  isPicked,
  isHighlighted,
  isDimmed,
  onLook,
  onPick,
}: ProblemButtonProps) {
  return (
    <button
      type="button"
      data-problem={text}
      aria-pressed={isPicked}
      onClick={(event) => onPick(event.currentTarget)}
      onPointerEnter={({ pointerType }) =>
        pointerType !== "touch" && onLook([text])
      }
      onPointerLeave={() => onLook(NOTHING)}
      onFocus={({ currentTarget }) =>
        currentTarget.matches(":focus-visible") && onLook([text])
      }
      onBlur={() => onLook(NOTHING)}
      className={cn(
        "relative flex min-h-12 w-full items-center justify-between gap-3 rounded-3xl border-2 border-transparent px-4 py-2 text-left font-medium leading-snug outline-offset-2 outline-primary focus-visible:outline focus-visible:outline-2 motion-safe:transition dark:outline-primary-dark",
        isDimmed && "roomy:opacity-50",
        isPicked && "bg-primary text-accent-1 forced-colors:!bg-[Highlight]",
        !isPicked && isHighlighted && "bg-highlight text-primary",
        !isPicked &&
          !isHighlighted &&
          `${TINT} text-accent-3 dark:text-accent-1`
      )}
    >
      <span
        className={cn(
          "min-w-0 [overflow-wrap:anywhere]",
          isPicked &&
            "forced-colors:forced-color-adjust-none forced-colors:text-[HighlightText]"
        )}
      >
        {text}
      </span>
      <svg
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={cn(
          "h-5 w-5 shrink-0 text-highlight motion-safe:transition",
          !isPicked && "scale-50 opacity-0"
        )}
      >
        <path d="M5 13l4.5 4.5L19 7" />
      </svg>
      <span
        data-dot={text}
        className="absolute -bottom-0.5 left-[1.1875rem] roomy:-right-0.5 roomy:bottom-1/2 roomy:left-auto"
      />
    </button>
  );
}

interface ServiceRowProps {
  readonly challenge: Challenge;
  readonly picks: readonly string[];
  readonly lookedAt: readonly string[];
  readonly highlighted: readonly string[];
  readonly connection: ConnectionKind | undefined;
  readonly isLaidOut: boolean;
  readonly onLook: (problems: readonly string[]) => void;
  readonly onPick: (problem: Problem, button: HTMLButtonElement) => void;
}

function ServiceRow({
  challenge: { id, iconPath, title, description, problems },
  picks,
  lookedAt,
  highlighted,
  connection,
  isLaidOut,
  onLook,
  onPick,
}: ServiceRowProps) {
  const titleId = `service-${id}`;
  const texts = problems.map(({ text }) => text);
  const isPicked = texts.some((text) => picks.includes(text));
  const isResting = isLaidOut && connection !== "main";
  const isDimming = lookedAt.length > 0;
  const isRowLookedAt = texts.some((text) => lookedAt.includes(text));

  return (
    <li className={`${COLUMNS} roomy:items-center unscripted:block`}>
      <div
        role="group"
        aria-labelledby={titleId}
        className="flex flex-col gap-2.5 unscripted:hidden"
      >
        {problems.map((problem) => (
          <ProblemButton
            key={problem.text}
            text={problem.text}
            isPicked={picks.includes(problem.text)}
            isHighlighted={highlighted.includes(problem.text)}
            isDimmed={
              isDimming && !isRowLookedAt && !picks.includes(problem.text)
            }
            onLook={onLook}
            onPick={(button) => onPick(problem, button)}
          />
        ))}
      </div>
      <div
        onPointerEnter={({ pointerType }) =>
          pointerType !== "touch" && onLook(texts)
        }
        onPointerLeave={() => onLook(NOTHING)}
        className={cn(
          "mt-4 grid grid-cols-[2.625rem_minmax(0,1fr)] items-center gap-x-3.5 motion-safe:transition-opacity roomy:col-start-3 roomy:mt-0 roomy:grid-cols-[3rem_minmax(0,1fr)] roomy:gap-x-5",
          isDimming && !connection && "roomy:opacity-50"
        )}
      >
        <input
          type="checkbox"
          aria-label={`Read more: ${title}`}
          onKeyDown={({ key, currentTarget }) =>
            key === "Enter" && currentTarget.click()
          }
          className={cn(
            "peer z-[1] col-start-1 col-end-3 row-start-1 h-full w-full cursor-pointer opacity-0 roomy:hidden unscripted:hidden",
            isPicked && "hidden"
          )}
        />
        <div
          className={cn(
            "col-start-2 row-start-1 flex items-center justify-between gap-3 rounded-lg outline-offset-2 outline-primary peer-checked:[&_svg]:rotate-180 peer-focus-visible:outline peer-focus-visible:outline-2 motion-safe:transition-transform motion-safe:duration-300 print:!transform-none dark:outline-primary-dark",
            isResting &&
              "motion-safe:delay-200 roomy:translate-y-[--resting-title]"
          )}
        >
          <h3
            id={titleId}
            className={cn(
              "break-words text-xl font-bold leading-tight tracking-tight [text-wrap:balance] motion-safe:transition-colors roomy:text-[clamp(1.2rem,2cqw,1.4rem)]",
              connection
                ? "text-primary dark:text-primary-dark"
                : "text-accent-3 dark:text-accent-1"
            )}
          >
            {title}
          </h3>
          <svg
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={cn(
              "h-5 w-5 shrink-0 text-primary motion-safe:transition-transform dark:text-primary-dark roomy:hidden unscripted:hidden print:hidden",
              isPicked && "hidden"
            )}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
        <span
          className={cn(
            "relative col-start-1 row-start-1 h-[2.625rem] w-[2.625rem] rounded-2xl p-2.5 motion-safe:transition-colors roomy:row-span-2 roomy:h-12 roomy:w-12 roomy:p-3",
            connection
              ? "bg-emphasis text-accent-1"
              : `${TINT} text-primary dark:text-primary-dark`
          )}
        >
          <svg
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d={iconPath} />
          </svg>
          <span
            data-dot={id}
            className="absolute -top-1 left-1/2 roomy:-left-[0.5625rem] roomy:top-1/2"
          />
        </span>
        <p
          data-answer
          className={cn(
            "col-start-2 max-w-xl pt-1 leading-relaxed text-accent-3 peer-checked:block motion-safe:transition-opacity motion-safe:duration-300 roomy:block unscripted:block print:block print:!opacity-100 dark:text-accent-1",
            !isPicked && "hidden",
            isResting ? "roomy:opacity-0" : "motion-safe:delay-200"
          )}
        >
          {description}
        </p>
      </div>
    </li>
  );
}

interface ServicePickerProps {
  readonly picks: readonly string[];
  readonly onToggle: (problem: string) => void;
  readonly onReachOut: () => void;
  readonly isReachOutInView: boolean;
}

export function ServicePicker({
  picks,
  onToggle,
  onReachOut,
  isReachOutInView,
}: ServicePickerProps) {
  const [dots, setDots] = React.useState<DotPositions>(new Map());
  const [lookedAt, setLookedAt] = React.useState(NOTHING);
  const [scrolledTo, setScrolledTo] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const hasTakenPart = React.useRef(picks.length > 0);
  const list = React.useRef<HTMLUListElement>(null);
  const highlighted =
    scrolledTo && lookedAt.length === 0 ? [scrolledTo] : lookedAt;
  const connections = getConnections([...picks, ...highlighted]);

  const keepLinesAttached = React.useCallback((picker: HTMLDivElement) => {
    let isFirstMeasurement = true;
    const observer = new ResizeObserver(() => {
      const placeDots = () => setDots(measureDots(picker));
      centreRestingTitles(picker);
      if (isFirstMeasurement) {
        isFirstMeasurement = false;
        placeDots();
      } else {
        flushSync(placeDots);
      }
    });
    observer.observe(picker);
    picker.querySelectorAll("li").forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const { matches: canHoverAndMove } = window.matchMedia(
      "(hover: hover) and (prefers-reduced-motion: no-preference)"
    );
    if (!canHoverAndMove) {
      return undefined;
    }
    let ending: ReturnType<typeof setTimeout>;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some(({ isIntersecting }) => isIntersecting)) {
          observer.disconnect();
          setLookedAt((current) => (hasTakenPart.current ? current : EXAMPLE));
          ending = setTimeout(
            () =>
              setLookedAt((current) =>
                current === EXAMPLE ? NOTHING : current
              ),
            EXAMPLE_MILLISECONDS
          );
        }
      },
      { rootMargin: "0px 0px -25% 0px" }
    );
    observer.observe(list.current?.firstElementChild as Element);
    return () => {
      observer.disconnect();
      clearTimeout(ending);
    };
  }, []);

  React.useEffect(() => {
    if (!window.matchMedia(TOUCH_SCREEN).matches) {
      return undefined;
    }
    const problems = list.current as HTMLElement;
    const followScroll = () => setScrolledTo(findProblemInMiddle(problems));
    const firstLook = requestAnimationFrame(followScroll);
    window.addEventListener("scroll", followScroll, { passive: true });
    return () => {
      cancelAnimationFrame(firstLook);
      window.removeEventListener("scroll", followScroll);
    };
  }, []);

  function look(problems: readonly string[]) {
    hasTakenPart.current = true;
    setLookedAt(problems);
  }

  function togglePick(
    challenge: Challenge,
    problem: Problem,
    button: HTMLButtonElement
  ) {
    hasTakenPart.current = true;
    const isPicked = picks.includes(problem.text);
    const count = getMessageCount(picks.length + (isPicked ? -1 : 1));
    flushSync(() => {
      setAnnouncement(
        `${isPicked ? "Removed." : getAnnouncement(challenge, problem)} ${count}.`
      );
      onToggle(problem.text);
    });
    glideTo(button.closest("li") as HTMLElement, "nearest");
  }

  return (
    <div className="[container:picker/inline-size]">
      <div className="mx-auto mb-6 max-w-2xl text-center unscripted:hidden">
        <h3 className="mb-2 text-2xl md:text-3xl font-bold text-primary dark:text-primary-dark">
          What sounds familiar?
        </h3>
        <p className="text-accent-3 dark:text-accent-1">
          <span className="hidden roomy:inline hoverless:hidden">
            Hover over one to see how I&apos;d help. Click to add it to your
            message.
          </span>
          <span className="roomy:hidden hoverless:inline">
            Tap one to see how I&apos;d help and add it to your message.
          </span>
        </p>
      </div>
      <div ref={keepLinesAttached} className="relative">
        <Lines connections={connections} dots={dots} />
        <ul ref={list} className="relative space-y-9 roomy:space-y-6">
          {challenges.map((challenge) => (
            <ServiceRow
              key={challenge.id}
              challenge={challenge}
              picks={picks}
              lookedAt={lookedAt}
              highlighted={highlighted}
              connection={getConnectionKind(connections, challenge.id)}
              isLaidOut={dots.size > 0}
              onLook={look}
              onPick={(problem, button) =>
                togglePick(challenge, problem, button)
              }
            />
          ))}
        </ul>
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <div
        className={`${COLUMNS} picks-bar pointer-events-none relative z-10 my-4 flex min-h-14 roomy:h-14 roomy:content-end [@media(min-height:30rem)]:sticky [@media(min-height:30rem)]:bottom-3`}
      >
        {picks.length > 0 && (
          <div
            className={cn(
              "pointer-events-auto flex flex-1 flex-wrap items-center justify-between gap-x-3 rounded-[1.75rem] border-2 border-primary bg-accent-1 py-1 pl-4 pr-1 text-accent-3 shadow-md roomy:col-start-2 roomy:w-full roomy:max-w-32 roomy:flex-col roomy:gap-2 roomy:justify-self-center roomy:p-1 roomy:pt-2.5 print:hidden dark:border-primary-dark dark:bg-accent-3 dark:text-accent-1",
              isReachOutInView && "invisible has-[:focus-visible]:visible"
            )}
          >
            <span className="flex-1 basis-28 leading-tight roomy:basis-auto roomy:text-balance roomy:text-center roomy:text-sm roomy:leading-tight">
              {getMessageCount(picks.length)}
            </span>
            <button
              type="button"
              onClick={onReachOut}
              data-umami-event="Reach out"
              data-umami-event-location="Services picker"
              className={`${FILLED_BUTTON} min-h-11 whitespace-nowrap px-4 roomy:w-full roomy:px-0`}
            >
              Reach out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
