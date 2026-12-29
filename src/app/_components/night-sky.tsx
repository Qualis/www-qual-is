"use client";

import React from "react";
import { TOUCH_SCREEN } from "@/lib/constants";
import { createNightSky, type NightSky as Sky } from "@/lib/nightSky";
import {
  FINISHED_INTRO_SECONDS,
  NightSkyMotion,
  type Pointer,
} from "@/lib/nightSkyMotion";
import { paintBackdrop, paintScene } from "./night-sky-painter";

interface Props {
  readonly children: React.ReactNode;
}

interface Stage {
  readonly section: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly text: HTMLElement;
  readonly wordSlot: HTMLElement;
}

interface Show {
  readonly layout: string;
  readonly sky: Sky;
  readonly backdrop: HTMLCanvasElement;
  readonly motion: NightSkyMotion;
}

const LONGEST_FRAME_SECONDS = 0.1;
const LARGEST_PIXEL_RATIO = 2;
const TOUCH_LINGER_SECONDS = 2;
const WORD_SEEN_RATIO = 0.3;
const PATH_ON_SCREEN = { from: 1.05, to: 0.75 };

type Measurements = ReturnType<typeof measureStage>;

function measureStage({ section, wordSlot }: Stage) {
  const { left, top, width, height } = section.getBoundingClientRect();
  const slot = wordSlot.getBoundingClientRect();
  return {
    size: { width, height },
    slot: {
      left: slot.left - left,
      top: slot.top - top,
      width: slot.width,
      height: slot.height,
    },
    pixelRatio: Math.min(window.devicePixelRatio, LARGEST_PIXEL_RATIO),
  };
}

function hasArea({ size }: Measurements) {
  return Math.min(size.width, size.height) > 0;
}

function prepareShow(
  stage: Stage,
  context: CanvasRenderingContext2D,
  measurements: Measurements,
  hasPath: boolean
): Show {
  const { size, slot, pixelRatio } = measurements;
  const chart = createNightSky(size, slot);
  const sky = hasPath ? chart : { ...chart, path: [] };
  stage.canvas.width = size.width * pixelRatio;
  stage.canvas.height = size.height * pixelRatio;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  stage.section.style.setProperty("--word-left", `${slot.left}px`);
  stage.section.style.setProperty("--word-top", `${slot.top}px`);
  return {
    layout: JSON.stringify(measurements),
    sky,
    backdrop: paintBackdrop(sky, pixelRatio),
    motion: new NightSkyMotion(sky),
  };
}

function startShow(stage: Stage, context: CanvasRenderingContext2D) {
  const { matches: isStill } = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  const { matches: isTouchScreen } = window.matchMedia(TOUCH_SCREEN);
  const { section } = stage;
  let show: Show | null = null;
  let pointer: Pointer | null = null;
  let now = 0;
  let introAge = isStill ? FINISHED_INTRO_SECONDS : 0;
  let isWordSeen = false;
  let scrolledShare = 0;
  let lastFrameAt = 0;
  let frameRequest = 0;

  function paint(elapsed: number) {
    now += elapsed;
    introAge += isWordSeen ? elapsed : 0;
    if (show) {
      paintScene(
        context,
        show.backdrop,
        show.sky,
        show.motion.advance(now, elapsed, pointer, introAge, scrolledShare)
      );
    }
  }

  function fitShowToStage() {
    const measurements = measureStage(stage);
    if (
      hasArea(measurements) &&
      JSON.stringify(measurements) !== show?.layout
    ) {
      show = prepareShow(stage, context, measurements, isTouchScreen);
      paint(0);
    }
  }

  function playFrame(time: number) {
    paint(Math.min(LONGEST_FRAME_SECONDS, (time - lastFrameAt) / 1000));
    lastFrameAt = time;
    frameRequest = requestAnimationFrame(playFrame);
  }

  function pause() {
    cancelAnimationFrame(frameRequest);
  }

  function play() {
    pause();
    lastFrameAt = performance.now();
    frameRequest = requestAnimationFrame(playFrame);
  }

  function followPointer({ clientX, clientY, pointerType }: PointerEvent) {
    const { left, top } = stage.canvas.getBoundingClientRect();
    const isTouch = pointerType === "touch";
    pointer = {
      x: clientX - left,
      y: clientY - top,
      isHovering: !isTouch,
      shownUntil: isTouch ? now + TOUCH_LINGER_SECONDS : Infinity,
    };
  }

  function followScroll() {
    const slot = stage.wordSlot.getBoundingClientRect();
    const skyLag =
      stage.canvas.getBoundingClientRect().top -
      section.getBoundingClientRect().top;
    const wordPlace =
      (slot.top + slot.height / 2 + skyLag) / window.innerHeight;
    scrolledShare =
      (PATH_ON_SCREEN.from - wordPlace) /
      (PATH_ON_SCREEN.from - PATH_ON_SCREEN.to);
  }

  function releasePointer() {
    if (pointer?.isHovering) {
      pointer = { ...pointer, isHovering: false, shownUntil: now };
    }
  }

  const sizeObserver = new ResizeObserver(fitShowToStage);
  const viewObserver = new IntersectionObserver((entries) =>
    entries.at(-1)?.isIntersecting ? play() : pause()
  );

  const wordObserver = new IntersectionObserver(
    (entries) => {
      isWordSeen ||= entries.some(
        ({ intersectionRatio }) => intersectionRatio >= WORD_SEEN_RATIO
      );
    },
    { threshold: WORD_SEEN_RATIO }
  );

  fitShowToStage();
  sizeObserver.observe(section);
  sizeObserver.observe(stage.text);
  if (!isStill) {
    viewObserver.observe(section);
    wordObserver.observe(stage.wordSlot);
    section.addEventListener("pointermove", followPointer);
    section.addEventListener("pointerdown", followPointer);
    section.addEventListener("pointerleave", releasePointer);
    if (isTouchScreen) {
      window.addEventListener("scroll", followScroll, { passive: true });
    }
  }

  return () => {
    pause();
    sizeObserver.disconnect();
    viewObserver.disconnect();
    wordObserver.disconnect();
    section.removeEventListener("pointermove", followPointer);
    section.removeEventListener("pointerdown", followPointer);
    section.removeEventListener("pointerleave", releasePointer);
    window.removeEventListener("scroll", followScroll);
  };
}

export function NightSky({ children }: Props) {
  const section = React.useRef<HTMLElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const text = React.useRef<HTMLDivElement>(null);
  const wordSlot = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    const stage = {
      section: section.current,
      canvas: canvas.current,
      text: text.current,
      wordSlot: wordSlot.current,
    } as Stage;
    const context = stage.canvas.getContext("2d");
    return context ? startShow(stage, context) : undefined;
  }, []);

  return (
    <section
      ref={section}
      className="night-sky relative isolate flex min-h-[calc(100svh-4rem-1px)] items-center overflow-hidden bg-accent-3 [print-color-adjust:exact]"
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="night-sky-backdrop absolute inset-0 -z-20 h-full w-full forced-colors:hidden"
      />
      <div className="night-sky-shade night-sky-backdrop absolute inset-0 -z-10 forced-colors:hidden" />
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-24 pt-9 sm:gap-10 sm:px-6 sm:pb-12 sm:pt-16 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-20">
        <div ref={text} className="night-sky-text">
          {children}
        </div>
        <div
          ref={wordSlot}
          className="h-[150px] sm:h-[220px] lg:h-[360px] unscripted:hidden"
        />
      </div>
    </section>
  );
}
