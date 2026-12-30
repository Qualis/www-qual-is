import cn from "classnames";
import { Ref } from "react";
import { CoverPartKind, PostCover } from "@/interfaces/post";
import { COVER_SIZE } from "@/lib/coverShapes";

export interface DrawingColors {
  readonly paper: string;
  readonly accent: string;
  readonly accentLine: string;
  readonly tick: string;
}

type Props = {
  cover: PostCover;
  colors: DrawingColors;
  className: string;
  lineClassName: string;
  ref?: Ref<SVGSVGElement>;
};

const REDRAWN_KINDS: readonly CoverPartKind[] = ["line", "accentLine"];

function getPartStyles({
  paper,
  accent,
  accentLine,
  tick,
}: DrawingColors): Readonly<Record<CoverPartKind, string>> {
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
    accent,
    glass: `${accent} opacity-45`,
    ink: "fill-accent-3 stroke-none",
    white: "fill-accent-1",
    plainWhite: "fill-accent-1 stroke-none",
    yellow: "fill-highlight",
    lightBlue: "fill-accent-2",
    blue: "fill-primary-dark",
    mainBlue: "fill-primary",
  };
}

export function CoverDrawing({
  cover,
  colors,
  className,
  lineClassName,
  ref,
}: Props) {
  const partStyles = new Map(Object.entries(getPartStyles(colors)));

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${COVER_SIZE.width} ${COVER_SIZE.height}`}
      className={className}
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
            className={cn(partStyles.get(kind), isRedrawn && lineClassName)}
          />
        );
      })}
    </svg>
  );
}
