"use client";

import cn from "classnames";
import Link from "next/link";
import React from "react";
import {
  delayNextStops,
  getMinutesLeft,
  getReadingNodes,
  getReadingPosition,
  getSectionFill,
  getSectionStops,
  POST_END_ID,
  POST_START_ID,
  type PostSection,
  type ReadingNode,
} from "@/lib/readingProgress";

type NodeStyle = React.CSSProperties & Record<"--fill", number>;

interface LineNodeProps {
  readonly node: ReadingNode;
  readonly index: number;
  readonly position: number;
  readonly isSubsection: boolean;
  readonly isSubsectionBeingRead: boolean;
  readonly onPick: () => void;
}

interface Props {
  readonly sections: readonly PostSection[];
  readonly children: React.ReactNode;
}

interface Reading {
  readonly restDistances: readonly number[];
  readonly stops: readonly number[];
}

const NOTHING_PICKED = -1;
const NOT_MEASURED: Reading = { restDistances: [], stops: [] };
const END: PostSection = { id: POST_END_ID, title: "End", words: 0 };
const CURRENT_DOT =
  "scale-125 bg-highlight dark:bg-highlight-dark forced-colors:!bg-[color:Highlight]";
const DOT_ABOVE_CURRENT_SUBSECTION =
  "max-lg:scale-125 max-lg:bg-highlight max-lg:dark:bg-highlight-dark max-lg:forced-colors:!bg-[color:Highlight] lg:bg-primary lg:dark:bg-primary-dark lg:forced-colors:!bg-[color:CanvasText]";
const READ_DOT =
  "bg-primary dark:bg-primary-dark forced-colors:!bg-[color:CanvasText]";
const UNREAD_DOT = "bg-accent-1 dark:bg-accent-3";

function getSectionStart(id: string) {
  return document.getElementById(id) as HTMLElement;
}

function measureReading(
  post: HTMLElement,
  nodes: readonly ReadingNode[]
): Reading {
  const { clientHeight } = document.documentElement;
  const topOffset =
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
    0;
  const thirdOfView = (clientHeight - topOffset) / 3;
  const restDistances = nodes.map(
    ({ id }) => getSectionStart(id).getBoundingClientRect().top - topOffset
  );
  return {
    restDistances,
    stops: getSectionStops(
      restDistances.map((distance) => distance - thirdOfView),
      post.getBoundingClientRect().bottom - clientHeight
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

function keepInViewOfList(node: HTMLDivElement | null) {
  if (node) {
    const list = node.closest("nav") as HTMLElement;
    list.scrollTop = node.offsetTop - list.clientHeight / 2;
  }
}

function getDotStyle(index: number, position: number) {
  if (index === Math.floor(position)) {
    return CURRENT_DOT;
  }
  return index < position ? READ_DOT : UNREAD_DOT;
}

function LineNode({
  node: { id, title, words },
  index,
  position,
  isSubsection,
  isSubsectionBeingRead,
  onPick,
}: LineNodeProps) {
  const isReached = index === Math.floor(position);
  const isCurrent = isReached || isSubsectionBeingRead;

  return (
    <div
      ref={isReached ? keepInViewOfList : undefined}
      className={cn(
        "relative basis-0",
        isSubsection ? "min-w-0" : "min-w-[24px] lg:min-w-0"
      )}
      style={
        {
          flexGrow: words,
          "--fill": getSectionFill(position, index),
        } as NodeStyle
      }
    >
      {id !== END.id && (
        <span className="visible absolute left-3 right-[-0.75rem] top-[0.6875rem] h-0.5 bg-primary/20 dark:bg-primary-dark/30 lg:bottom-[-0.75rem] lg:left-[0.6875rem] lg:right-auto lg:top-3 lg:h-auto lg:w-0.5">
          <span className="block h-full w-full origin-left scale-x-[var(--fill)] bg-primary dark:bg-primary-dark lg:origin-top lg:scale-x-100 lg:scale-y-[var(--fill)] forced-colors:!bg-[color:CanvasText]" />
        </span>
      )}
      <Link
        href={`#${id}`}
        prefetch={false}
        onNavigate={(navigation) => {
          navigation.preventDefault();
          onPick();
          goToSection(id);
        }}
        aria-current={isCurrent ? "location" : undefined}
        className={cn(
          "relative flex w-[24px] gap-2 transition-colors hover:text-primary dark:hover:text-primary-dark lg:w-auto",
          isSubsection ? "lg:pb-1" : "lg:pb-2",
          { "text-primary dark:text-primary-dark": isCurrent }
        )}
      >
        <span className="flex h-6 w-[24px] shrink-0 items-center justify-center lg:w-6">
          <span
            className={cn(
              "rounded-full border-primary transition dark:border-primary-dark",
              isSubsection
                ? "h-2.5 w-2.5 border-2"
                : "h-3.5 w-3.5 border-[3px]",
              isSubsectionBeingRead
                ? DOT_ABOVE_CURRENT_SUBSECTION
                : getDotStyle(index, position)
            )}
          />
        </span>
        <span
          className={cn(
            "sr-only lg:not-sr-only lg:font-medium lg:leading-snug",
            isSubsection
              ? "lg:line-clamp-2 lg:pt-[0.1875rem] lg:text-[0.8125rem]"
              : "lg:py-0.5"
          )}
        >
          {title}
        </span>
      </Link>
    </div>
  );
}

export function ReadingLine({ sections, children }: Props) {
  const nodes = React.useMemo(() => getReadingNodes(sections), [sections]);
  const [{ restDistances, stops }, setReading] = React.useState(NOT_MEASURED);
  const [pickedIndex, setPickedIndex] = React.useState(NOTHING_PICKED);

  const followReader = React.useCallback(
    (post: HTMLDivElement) => {
      let lastPosition = 0;

      function updateReading() {
        const reading = measureReading(post, nodes);
        const position = getReadingPosition(reading.stops);
        const previousPosition = lastPosition;
        lastPosition = position;
        setReading(reading);
        setPickedIndex((picked) =>
          position < picked && picked <= previousPosition
            ? NOTHING_PICKED
            : picked
        );
      }

      setPickedIndex(
        nodes.findIndex(({ id }) => window.location.hash === `#${id}`)
      );
      updateReading();
      window.addEventListener("scroll", updateReading, { passive: true });
      window.addEventListener("resize", updateReading);
      return () => {
        window.removeEventListener("scroll", updateReading);
        window.removeEventListener("resize", updateReading);
      };
    },
    [nodes]
  );

  const position = getReadingPosition(
    delayNextStops(stops, restDistances, pickedIndex)
  );
  const currentNode = nodes.at(Math.floor(position));
  const isFinished = position === nodes.length;

  function renderNodes(siblings: readonly PostSection[], isSubsection = false) {
    return siblings.map((node) => {
      const index = [...nodes, END].indexOf(node);
      const { id, subsections = [] } = node;

      return (
        <li key={id} className="contents">
          <LineNode
            node={node}
            index={index}
            position={position}
            isSubsection={isSubsection}
            isSubsectionBeingRead={subsections.some(
              (subsection) => subsection === currentNode
            )}
            onPick={() => setPickedIndex(index)}
          />
          {subsections.length > 0 && (
            <ol className="contents max-lg:invisible">
              {renderNodes(subsections, true)}
            </ol>
          )}
        </li>
      );
    });
  }

  return (
    <div className="lg:grid lg:grid-cols-[min(15rem,25%)_minmax(0,1fr)] lg:gap-12 print:block">
      <nav
        aria-label="Sections in this post"
        className="not-prose sticky top-16 z-40 -mx-5 flex flex-col gap-1 border-b border-primary/10 bg-accent-1/95 px-5 py-2 text-sm backdrop-blur-sm dark:bg-accent-3/95 max-lg:[@media(max-height:480px)]:static lg:top-24 lg:-mx-2 lg:max-h-[calc(100vh-8rem)] lg:min-h-[min(36rem,calc(100vh-8rem))] lg:gap-3 lg:self-start lg:overflow-y-auto lg:border-0 lg:px-2 lg:py-0 lg:backdrop-blur-none print:hidden"
      >
        <p className="flex gap-2 lg:pl-1">
          <span className="truncate font-medium text-primary dark:text-primary-dark empty:hidden lg:hidden">
            {currentNode?.title}
          </span>
          <span className="shrink-0">
            {isFinished
              ? "Finished"
              : `${getMinutesLeft(nodes, position)} min left`}
          </span>
        </p>
        <ol className="-mx-[5px] flex lg:mx-0 lg:flex-1 lg:flex-col">
          {renderNodes([...sections, END])}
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
