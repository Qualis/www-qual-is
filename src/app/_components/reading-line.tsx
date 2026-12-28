"use client";

import cn from "classnames";
import Link from "next/link";
import React from "react";
import {
  getMinutesLeft,
  getReadingPosition,
  getSectionFill,
  getSectionStops,
  POST_END_ID,
  POST_START_ID,
  type PostSection,
} from "@/lib/readingProgress";

type SectionStyle = React.CSSProperties & Record<"--fill", number>;

interface Props {
  readonly sections: readonly PostSection[];
  readonly children: React.ReactNode;
}

const NOTHING_PICKED = -1;

interface Reading {
  readonly position: number;
  readonly isTooLateToReachTop: readonly boolean[];
}

const END: PostSection = { id: POST_END_ID, title: "End", words: 0 };

function getSectionStart(id: string) {
  return document.getElementById(id) as HTMLElement;
}

function measureReading(
  post: HTMLElement,
  sections: readonly PostSection[]
): Reading {
  const topOffset =
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
    0;
  const distances = sections.map(
    ({ id }) => getSectionStart(id).getBoundingClientRect().top - topOffset
  );
  const endDistance =
    post.getBoundingClientRect().bottom - document.documentElement.clientHeight;
  const stops = getSectionStops(distances, endDistance);
  return {
    position: getReadingPosition(stops, endDistance),
    isTooLateToReachTop: distances.map(
      (distance, index) => distance !== stops.at(index)
    ),
  };
}

function goToSection(id: string) {
  const target = getSectionStart(id);
  const { matches: isReducedMotionPreferred } = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  if (window.location.hash !== `#${id}`) {
    window.history.pushState(null, "", `#${id}`);
  }
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({
    behavior: isReducedMotionPreferred ? "auto" : "smooth",
  });
}

function keepInViewOfList(section: HTMLLIElement | null) {
  if (section) {
    const list = section.closest("nav") as HTMLElement;
    list.scrollTop = section.offsetTop - list.clientHeight / 2;
  }
}

export function ReadingLine({ sections, children }: Props) {
  const [{ position, isTooLateToReachTop }, setReading] =
    React.useState<Reading>({ position: 0, isTooLateToReachTop: [] });
  const [pickedIndex, setPickedIndex] = React.useState(NOTHING_PICKED);

  const followReader = React.useCallback(
    (post: HTMLDivElement) => {
      let lastPosition = 0;

      function updateReading() {
        const reading = measureReading(post, sections);
        const previousPosition = lastPosition;
        lastPosition = reading.position;
        setReading(reading);
        setPickedIndex((picked) =>
          reading.position < picked && picked <= previousPosition
            ? NOTHING_PICKED
            : picked
        );
      }

      setPickedIndex(
        sections.findIndex(({ id }) => window.location.hash === `#${id}`)
      );
      updateReading();
      window.addEventListener("scroll", updateReading, { passive: true });
      window.addEventListener("resize", updateReading);
      return () => {
        window.removeEventListener("scroll", updateReading);
        window.removeEventListener("resize", updateReading);
      };
    },
    [sections]
  );

  const isFinished = position === sections.length;
  const lastReachedIndex = Math.floor(position);
  const currentIndex =
    pickedIndex !== NOTHING_PICKED && isTooLateToReachTop.at(pickedIndex)
      ? Math.min(pickedIndex, lastReachedIndex)
      : lastReachedIndex;

  return (
    <div className="lg:grid lg:grid-cols-[min(15rem,25%)_minmax(0,1fr)] lg:gap-12 print:block">
      <nav
        aria-label="Sections in this post"
        className="not-prose sticky top-16 z-40 -mx-5 flex flex-col gap-1 border-b border-primary/10 bg-accent-1/95 px-5 py-2 text-sm backdrop-blur-sm dark:bg-accent-3/95 max-lg:[@media(max-height:480px)]:static lg:top-24 lg:-mx-2 lg:h-[min(36rem,calc(100vh-8rem))] lg:gap-4 lg:self-start lg:overflow-y-auto lg:border-0 lg:px-2 lg:py-0 lg:backdrop-blur-none print:hidden"
      >
        <p className="flex gap-2 lg:pl-1">
          <span className="truncate font-medium text-primary dark:text-primary-dark empty:hidden lg:hidden">
            {sections.at(currentIndex)?.title}
          </span>
          <span className="shrink-0">
            {isFinished
              ? "Finished"
              : `${getMinutesLeft(sections, position)} min left`}
          </span>
        </p>
        <ol className="-mx-[5px] flex lg:mx-0 lg:flex-1 lg:flex-col">
          {[...sections, END].map(({ id, title, words }, index) => (
            <li
              key={id}
              ref={index === currentIndex ? keepInViewOfList : undefined}
              className="relative min-w-[24px] basis-0 lg:min-w-0"
              style={
                {
                  flexGrow: words,
                  "--fill": getSectionFill(position, index),
                } as SectionStyle
              }
            >
              {id !== END.id && (
                <span className="absolute left-3 right-[-0.75rem] top-[0.6875rem] h-0.5 bg-primary/20 dark:bg-primary-dark/30 lg:bottom-[-0.75rem] lg:left-[0.6875rem] lg:right-auto lg:top-3 lg:h-auto lg:w-0.5">
                  <span className="block h-full w-full origin-left scale-x-[var(--fill)] bg-primary dark:bg-primary-dark lg:origin-top lg:scale-x-100 lg:scale-y-[var(--fill)] forced-colors:bg-[color:CanvasText]" />
                </span>
              )}
              <Link
                href={`#${id}`}
                prefetch={false}
                onNavigate={(navigation) => {
                  navigation.preventDefault();
                  setPickedIndex(index);
                  goToSection(id);
                }}
                aria-current={index === currentIndex ? "location" : undefined}
                className={cn(
                  "relative flex w-[24px] gap-2 transition-colors hover:text-primary dark:hover:text-primary-dark lg:w-auto lg:pb-2",
                  {
                    "text-primary dark:text-primary-dark":
                      index === currentIndex,
                  }
                )}
              >
                <span className="flex h-6 w-[24px] shrink-0 items-center justify-center lg:w-6">
                  <span
                    className={cn(
                      "h-3.5 w-3.5 rounded-full border-[3px] border-primary transition dark:border-primary-dark",
                      {
                        "scale-125 bg-highlight dark:bg-highlight-dark forced-colors:bg-[color:Highlight]":
                          index === currentIndex,
                        "bg-primary dark:bg-primary-dark forced-colors:bg-[color:CanvasText]":
                          index !== currentIndex && index < position,
                        "bg-accent-1 dark:bg-accent-3":
                          index !== currentIndex && index >= position,
                      }
                    )}
                  />
                </span>
                <span className="sr-only lg:not-sr-only lg:py-0.5 lg:font-medium lg:leading-snug">
                  {title}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <div
        id={POST_START_ID}
        ref={followReader}
        className="post-text mx-auto w-full min-w-0 max-w-[60rem] focus:outline-none"
      >
        {children}
        <div id={POST_END_ID} className="focus:outline-none" />
      </div>
    </div>
  );
}
