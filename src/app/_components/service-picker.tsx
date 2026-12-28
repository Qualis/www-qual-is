"use client";

import cn from "classnames";
import React from "react";
import { flushSync } from "react-dom";
import {
  getConnectionPath,
  type ConnectionKind,
  type Point,
} from "@/lib/connectionPath";
import { splitAtPhrases } from "@/lib/phrases";
import {
  challenges,
  type Challenge,
  type ChallengeId,
  type Problem,
} from "./challenges";

type DotPositions = ReadonlyMap<string, Point>;

interface Connection {
  readonly problem: string;
  readonly service: ChallengeId;
  readonly kind: ConnectionKind;
}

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

function getMessageCount(count: number) {
  return `${count} ${count === 1 ? "pick" : "picks"} in your message`;
}

function getAnnouncement({ title }: Challenge, { alsoHelps }: Problem) {
  const other = challenges.find(({ id }) => id === alsoHelps);
  return `Service: ${title}.${other ? ` Also: ${other.title}.` : ""}`;
}

function scrollClearOfBars(problem: HTMLElement) {
  const { matches: isReducedMotionPreferred } = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  problem.scrollIntoView({
    block: "nearest",
    behavior: isReducedMotionPreferred ? "auto" : "smooth",
  });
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
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-primary print:hidden dark:text-primary-dark"
    >
      {connections.map(({ problem, service, kind }) => {
        const start = dots.get(problem);
        const end = dots.get(service);
        return (
          start &&
          end && (
            <path
              key={`${problem} ${service}`}
              d={getConnectionPath(start, end, kind)}
              pathLength="1"
              strokeWidth={kind === "main" ? 3 : 1.5}
              className="motion-safe:animate-[connect-dots_0.5s_ease-out]"
            />
          )
        );
      })}
    </svg>
  );
}

interface ProblemButtonProps {
  readonly text: string;
  readonly isPicked: boolean;
  readonly onPick: (button: HTMLButtonElement) => void;
}

function ProblemButton({ text, isPicked, onPick }: ProblemButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isPicked}
      onClick={(event) => onPick(event.currentTarget)}
      className={cn(
        "relative flex min-h-12 w-full items-center rounded-lg border-2 px-4 py-2 text-left text-[0.9375rem] leading-snug [overflow-wrap:anywhere] outline-offset-2 outline-primary focus-visible:outline focus-visible:outline-2 motion-safe:transition-colors paired:pl-3 roomy:pl-4 roomy:text-base roomy:leading-snug dark:outline-primary-dark",
        isPicked
          ? "border-primary bg-primary text-accent-1 forced-colors:!bg-[Highlight]"
          : "border-primary/70 bg-accent-1 text-accent-3 dark:border-primary-dark/70 dark:bg-accent-3 dark:text-accent-1"
      )}
    >
      <span
        className={
          isPicked
            ? "forced-colors:forced-color-adjust-none forced-colors:text-[HighlightText]"
            : undefined
        }
      >
        {text}
      </span>
      <span
        data-dot={text}
        className={cn(
          "absolute left-[-0.5rem] top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-[3px] motion-safe:transition paired:left-auto paired:right-[-0.5rem]",
          isPicked
            ? "scale-125 border-primary bg-primary dark:border-primary-dark dark:bg-primary-dark"
            : "border-primary/70 bg-accent-1 dark:border-primary-dark/70 dark:bg-accent-3"
        )}
      />
    </button>
  );
}

interface ServiceRowProps {
  readonly challenge: Challenge;
  readonly picks: readonly string[];
  readonly connection: ConnectionKind | undefined;
  readonly onPick: (problem: Problem, button: HTMLButtonElement) => void;
}

function ServiceRow({
  challenge: { id, iconPath, title, description, problems },
  picks,
  connection,
  onPick,
}: ServiceRowProps) {
  const titleId = `service-${id}`;
  const readMoreId = `${titleId}-text`;
  const pickedPhrases = problems
    .filter(({ text }) => picks.includes(text))
    .map(({ phrase }) => phrase);
  const borderColor = cn("motion-safe:transition-colors", {
    "border-primary dark:border-primary-dark": connection === "main",
    "border-primary/50 dark:border-primary-dark/60": connection === "other",
    "border-transparent dark:border-accent-1/10": !connection,
  });

  return (
    <li className="relative grid grid-cols-1 paired:grid-cols-[minmax(0,4fr)_minmax(8.25rem,3fr)] paired:items-center paired:gap-x-[clamp(1.5rem,10cqw,2.25rem)] roomy:grid-cols-[minmax(0,3fr)_minmax(0,8fr)] roomy:gap-x-[clamp(3rem,9cqw,7rem)] unscripted:block">
      <div
        role="group"
        aria-labelledby={titleId}
        className="flex flex-col gap-2 unscripted:hidden"
      >
        {problems.map((problem) => (
          <ProblemButton
            key={problem.text}
            text={problem.text}
            isPicked={picks.includes(problem.text)}
            onPick={(button) => onPick(problem, button)}
          />
        ))}
      </div>
      <div
        className={cn(
          "contents roomy:relative roomy:block roomy:rounded-xl roomy:border-2 roomy:bg-accent-1 roomy:px-5 roomy:py-4 roomy:shadow-sm dark:roomy:bg-accent-3",
          borderColor
        )}
      >
        <input
          type="checkbox"
          id={readMoreId}
          onKeyDown={({ key, currentTarget }) =>
            key === "Enter" && currentTarget.click()
          }
          className="peer absolute inset-0 z-[1] row-start-2 row-end-3 h-full w-full cursor-pointer opacity-0 paired:col-start-2 paired:row-start-1 paired:row-end-2 roomy:hidden unscripted:hidden"
        />
        <div
          className={cn(
            "relative mt-2 rounded-xl border-2 bg-accent-1 p-3 shadow-sm outline-offset-2 outline-primary peer-focus-visible:outline peer-focus-visible:outline-2 paired:mt-0 roomy:static roomy:mb-1.5 roomy:flex roomy:items-center roomy:gap-3 roomy:border-0 roomy:bg-transparent roomy:p-0 roomy:shadow-none dark:bg-accent-3 dark:outline-primary-dark dark:roomy:bg-transparent peer-checked:[&_label_svg]:rotate-180",
            borderColor
          )}
        >
          <span
            data-dot={id}
            className={cn(
              "absolute left-[-0.5rem] top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-[3px] motion-safe:transition",
              {
                "scale-125 border-primary bg-highlight dark:border-primary-dark dark:bg-highlight-dark":
                  connection === "main",
                "border-primary bg-primary dark:border-primary-dark dark:bg-primary-dark":
                  connection === "other",
                "border-primary/70 bg-accent-1 dark:border-primary-dark/70 dark:bg-accent-3":
                  !connection,
              }
            )}
          />
          <span
            className={cn(
              "hidden h-9 w-9 shrink-0 rounded-lg p-1.5 motion-safe:transition-colors roomy:block",
              connection === "main"
                ? "bg-highlight text-accent-3 dark:bg-highlight-dark"
                : "bg-highlight/10 text-highlight dark:bg-highlight-dark/10 dark:text-highlight-dark"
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
          </span>
          <h3
            id={titleId}
            className="break-words text-[0.9375rem] font-semibold leading-snug text-primary dark:text-primary-dark roomy:text-xl roomy:leading-snug"
          >
            {title}
          </h3>
          <label
            htmlFor={readMoreId}
            className="mt-1 flex items-center gap-1 text-sm text-accent-3 roomy:hidden unscripted:hidden dark:text-accent-1"
          >
            <span className="underline underline-offset-4">Read more</span>
            <span className="sr-only">: {title}</span>
            <svg
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-4 w-4 motion-safe:transition-transform"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </label>
        </div>
        <p
          className={cn(
            "relative col-span-full mt-2 hidden rounded-xl border-2 bg-accent-1 p-4 leading-relaxed text-accent-3 shadow-sm peer-checked:block roomy:mt-0 roomy:block roomy:border-0 roomy:bg-transparent roomy:p-0 roomy:shadow-none unscripted:block print:block dark:bg-accent-3 dark:text-accent-1 dark:roomy:bg-transparent",
            borderColor
          )}
        >
          {splitAtPhrases(description, pickedPhrases).map((part) =>
            pickedPhrases.includes(part) ? (
              <mark
                key={part}
                className="bg-highlight/30 text-inherit forced-colors:!bg-[Mark] forced-colors:!text-[MarkText] dark:bg-highlight-dark/25"
              >
                {part}
              </mark>
            ) : (
              <span key={part}>{part}</span>
            )
          )}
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
  const [announcement, setAnnouncement] = React.useState("");
  const connections = getConnections(picks);

  const keepLinesAttached = React.useCallback((picker: HTMLDivElement) => {
    const observer = new ResizeObserver(() =>
      flushSync(() => setDots(measureDots(picker)))
    );
    observer.observe(picker);
    picker
      .querySelectorAll("[data-dot]")
      .forEach(({ parentElement }) =>
        observer.observe(parentElement as HTMLElement)
      );
    return () => observer.disconnect();
  }, []);

  function togglePick(
    challenge: Challenge,
    problem: Problem,
    button: HTMLButtonElement
  ) {
    const isPicked = picks.includes(problem.text);
    const count = getMessageCount(picks.length + (isPicked ? -1 : 1));
    setAnnouncement(
      `${isPicked ? "Removed." : getAnnouncement(challenge, problem)} ${count}.`
    );
    onToggle(problem.text);
    scrollClearOfBars(button);
  }

  return (
    <div className="[container:picker/inline-size]">
      <div className="mx-auto mb-6 max-w-2xl text-center unscripted:hidden">
        <h3 className="mb-2 text-2xl md:text-3xl font-bold text-primary dark:text-primary-dark">
          What sounds familiar?
        </h3>
        <p className="text-accent-3 dark:text-accent-1">
          Pick any that fit to see which service helps. A thin line marks a
          second one. Your picks go into the message you start below.
        </p>
      </div>
      <div ref={keepLinesAttached} className="relative">
        <Lines connections={connections} dots={dots} />
        <ul className="relative space-y-6 pl-5 paired:space-y-4 paired:pl-0 roomy:space-y-3">
          {challenges.map((challenge) => (
            <ServiceRow
              key={challenge.id}
              challenge={challenge}
              picks={picks}
              connection={getConnectionKind(connections, challenge.id)}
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
      <div className="picks-bar pointer-events-none z-10 my-4 flex min-h-14 justify-center [@media(min-height:30rem)]:sticky [@media(min-height:30rem)]:bottom-3">
        {picks.length > 0 && (
          <div
            className={cn(
              "pointer-events-auto flex flex-1 flex-wrap items-center justify-between gap-x-3 rounded-[1.75rem] border-2 border-primary bg-accent-1 py-1 pl-4 pr-1 text-accent-3 shadow-md roomy:flex-none print:hidden dark:border-primary-dark dark:bg-accent-3 dark:text-accent-1",
              isReachOutInView && "invisible has-[:focus-visible]:visible"
            )}
          >
            <span className="flex-1 basis-28 leading-tight roomy:basis-auto">
              {getMessageCount(picks.length)}
            </span>
            <button
              type="button"
              onClick={onReachOut}
              data-umami-event="Reach out"
              data-umami-event-location="Services picker"
              className="min-h-11 whitespace-nowrap rounded-full bg-primary px-4 font-bold text-accent-1 outline-offset-2 outline-primary focus-visible:outline focus-visible:outline-2 dark:outline-primary-dark"
            >
              Reach out →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
