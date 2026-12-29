"use client";

import cn from "classnames";
import Link from "next/link";
import { CoverPartKind, PostSummary } from "@/interfaces/post";
import { COVER_SIZE } from "@/lib/coverShapes";
import { useHoldUntilInView } from "./use-hold-until-in-view";

type Props = Pick<PostSummary, "slug" | "title" | "topic" | "cover">;

interface CoverColors {
  readonly cover: string;
  readonly paper: string;
  readonly accent: string;
  readonly accentLine: string;
  readonly tick: string;
}

const DEFAULT_COLORS: CoverColors = {
  cover: "bg-primary text-accent-1",
  paper: "fill-primary",
  accent: "fill-highlight",
  accentLine: "stroke-highlight",
  tick: "stroke-accent-3",
};

const WHITE_ACCENT = {
  accent: "fill-accent-1",
  accentLine: "stroke-accent-1",
  tick: "stroke-accent-3",
};

const TOPIC_COLORS = new Map<string, CoverColors>([
  [
    "engineer",
    {
      ...DEFAULT_COLORS,
      cover: "bg-topic-engineer text-accent-1",
      paper: "fill-topic-engineer",
    },
  ],
  [
    "lead",
    {
      ...WHITE_ACCENT,
      cover: "bg-topic-lead text-accent-3",
      paper: "fill-topic-lead",
    },
  ],
  [
    "manage",
    {
      cover: "bg-topic-manage text-accent-3",
      paper: "fill-topic-manage",
      accent: "fill-emphasis",
      accentLine: "stroke-emphasis",
      tick: "stroke-accent-1",
    },
  ],
  [
    "think",
    {
      ...WHITE_ACCENT,
      cover: "bg-topic-think text-accent-3",
      paper: "fill-topic-think",
    },
  ],
]);

const REDRAWN_KINDS: readonly CoverPartKind[] = ["line", "accentLine"];

function getPartStyles({
  paper,
  accent,
  accentLine,
  tick,
}: CoverColors): Readonly<Record<CoverPartKind, string>> {
  return {
    line: "",
    accentLine: `${accentLine} [stroke-width:2.5]`,
    bold: "[stroke-linecap:round] [stroke-width:2.5]",
    thick: "[stroke-linecap:round] [stroke-width:5]",
    detail: "",
    fine: "[stroke-width:0.8]",
    dash: "[stroke-dasharray:3_3.5]",
    tick: `${tick} [stroke-linecap:round] [stroke-width:2.4]`,
    shape: paper,
    paper: `${paper} stroke-none`,
    solid: "fill-current stroke-none",
    faint: "fill-current stroke-none opacity-30",
    accent: `${accent} stroke-none`,
    glass: `${accent} stroke-none opacity-45`,
    ink: "fill-accent-3",
    white: "fill-accent-1",
    yellow: "fill-highlight",
    lightBlue: "fill-accent-2",
    blue: "fill-primary-dark",
    mainBlue: "fill-primary",
  };
}

const CoverImageWithTitle = ({ slug, title, topic, cover }: Props) => {
  const { isHeld, releaseOnceInView } = useHoldUntilInView();
  const colors = TOPIC_COLORS.get(topic) ?? DEFAULT_COLORS;
  const partStyles = new Map(Object.entries(getPartStyles(colors)));
  const redrawing = cn(
    "motion-safe:group-hover:animate-connect-dots motion-safe:group-focus-visible:animate-connect-dots",
    isHeld
      ? "motion-safe:hoverless:invisible"
      : "motion-safe:hoverless:animate-connect-dots"
  );

  return (
    <Link
      href={`/posts/${slug}`}
      aria-label={title}
      className={cn(
        "group relative flex aspect-[1300/630] w-full flex-col rounded-lg shadow-md transition-[transform,box-shadow] duration-300 [print-color-adjust:exact] hover:scale-[1.02] hover:shadow-xl",
        colors.cover
      )}
    >
      <svg
        ref={releaseOnceInView}
        viewBox={`0 0 ${COVER_SIZE.width} ${COVER_SIZE.height}`}
        className="min-h-32 w-full flex-1 pb-3 pt-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {cover.map(([kind, path], index) => {
          const isRedrawn = REDRAWN_KINDS.includes(kind);
          return (
            <path
              key={index}
              d={path}
              pathLength={isRedrawn ? 1 : undefined}
              className={cn(partStyles.get(kind), isRedrawn && redrawing)}
            />
          );
        })}
      </svg>
      <h3 className="break-words px-5 pb-5 text-lg font-bold leading-snug md:text-xl lg:text-2xl">
        {title}
      </h3>
      <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-sm opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        👀
      </span>
    </Link>
  );
};

export default CoverImageWithTitle;
