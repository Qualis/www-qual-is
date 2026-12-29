"use client";

import React from "react";

const COVERED_ENOUGH_TO_HIDE_FOCUS = 0.1;

function getCoveredShare(stage: HTMLElement, scene: HTMLElement) {
  const { bottom, height } = scene.getBoundingClientRect();
  const nextTop = stage.nextElementSibling?.getBoundingClientRect().top;
  const covered = (bottom - (nextTop ?? bottom)) / height;
  return Math.max(0, Math.min(1, covered || 0));
}

function followScroll(stage: HTMLElement) {
  const scene = stage.firstElementChild as HTMLElement;

  function showCoveredShare() {
    stage.style.setProperty(
      "--covered",
      getCoveredShare(stage, scene).toFixed(3)
    );
  }

  function fitToScene() {
    stage.style.setProperty("--scene-height", `${scene.offsetHeight}px`);
    showCoveredShare();
  }

  function uncoverFocus() {
    if (getCoveredShare(stage, scene) > COVERED_ENOUGH_TO_HIDE_FOCUS) {
      window.scrollTo({ top: 0 });
    }
  }

  const sizeObserver = new ResizeObserver(fitToScene);
  fitToScene();
  sizeObserver.observe(scene);
  window.addEventListener("scroll", showCoveredShare, { passive: true });
  stage.addEventListener("focusin", uncoverFocus);

  return () => {
    sizeObserver.disconnect();
    window.removeEventListener("scroll", showCoveredShare);
    stage.removeEventListener("focusin", uncoverFocus);
  };
}

export function PinnedStage({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const stage = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => followScroll(stage.current as HTMLElement), []);

  return (
    <div ref={stage} className="pinned-stage">
      {children}
    </div>
  );
}
