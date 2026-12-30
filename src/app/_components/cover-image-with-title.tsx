"use client";

import cn from "classnames";
import Link from "next/link";
import { PostSummary } from "@/interfaces/post";
import { CoverDrawing, DrawingColors } from "./cover-drawing";
import { useHoldUntilInView } from "./use-hold-until-in-view";

type Props = Pick<PostSummary, "slug" | "title" | "topic" | "cover">;

interface CoverColors extends DrawingColors {
  readonly cover: string;
}

const DEFAULT_COLORS: CoverColors = {
  cover: "bg-primary text-accent-1",
  paper: "fill-primary",
  accent: "fill-highlight stroke-none",
  accentLine: "stroke-highlight",
  tick: "stroke-accent-3",
};

const WHITE_ACCENT = {
  accent: "fill-accent-1 stroke-none",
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
      cover: "bg-topic-lead text-accent-3",
      paper: "fill-topic-lead",
      accent: "fill-primary stroke-none",
      accentLine: "stroke-primary",
      tick: "stroke-accent-1",
    },
  ],
  [
    "manage",
    {
      cover: "bg-topic-manage text-accent-3",
      paper: "fill-topic-manage",
      accent: "fill-emphasis stroke-none",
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

const CoverImageWithTitle = ({ slug, title, topic, cover }: Props) => {
  const { isHeld, releaseOnceInView } = useHoldUntilInView();
  const colors = TOPIC_COLORS.get(topic) ?? DEFAULT_COLORS;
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
      <CoverDrawing
        ref={releaseOnceInView}
        cover={cover}
        colors={colors}
        className="min-h-32 w-full flex-1 pb-3 pt-3.5"
        lineClassName={redrawing}
      />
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
