"use client";

import cn from "classnames";
import Link from "next/link";
import { CoverDot, PostSummary } from "@/interfaces/post";
import { COVER_SIZE } from "@/lib/postCover";
import { useHoldUntilInView } from "./use-hold-until-in-view";

type Props = Pick<PostSummary, "slug" | "title" | "topic" | "cover">;

const TOPIC_COLORS = new Map([
  ["engineer", "bg-topic-engineer"],
  ["lead", "bg-topic-lead"],
  ["manage", "bg-topic-manage"],
  ["think", "bg-topic-think"],
]);

function getDotsPath(dots: readonly CoverDot[]) {
  return dots.map(([x, y]) => `M${x} ${y}h0`).join("");
}

function getLinePath(dots: readonly CoverDot[]) {
  return `M${dots.map(([x, y]) => `${x} ${y}`).join("L")}`;
}

const CoverImageWithTitle = ({ slug, title, topic, cover }: Props) => {
  const { isHeld, releaseOnceInView } = useHoldUntilInView();

  return (
    <Link
      href={`/posts/${slug}`}
      aria-label={title}
      className={cn(
        "group relative flex aspect-[1300/630] w-full flex-col rounded-lg text-accent-1 shadow-md transition-[transform,box-shadow] duration-300 [print-color-adjust:exact] hover:scale-[1.02] hover:shadow-xl",
        TOPIC_COLORS.get(topic) ?? "bg-primary"
      )}
    >
      <svg
        ref={releaseOnceInView}
        viewBox={`0 0 ${COVER_SIZE.width} ${COVER_SIZE.height}`}
        className="min-h-24 w-full flex-1"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          d={getDotsPath(cover.backgroundDots)}
          strokeWidth="3"
          strokeLinecap="round"
          className="opacity-30"
        />
        <path
          d={getLinePath(cover.dots)}
          pathLength="1"
          strokeWidth="1.5"
          className={cn(
            "opacity-85 motion-safe:group-hover:animate-connect-dots motion-safe:group-focus-visible:animate-connect-dots",
            isHeld
              ? "motion-safe:hoverless:invisible"
              : "motion-safe:hoverless:animate-connect-dots"
          )}
        />
        <path
          d={getDotsPath(cover.dots)}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d={getDotsPath(cover.dots.slice(-1))}
          strokeWidth="9"
          strokeLinecap="round"
          className="stroke-highlight"
        />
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
