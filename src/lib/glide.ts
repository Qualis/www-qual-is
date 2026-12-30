const GLIDE_TIME = 500;
const LARGEST_ROUNDING = 2;
const TAKEOVERS = ["popstate", "pointerdown", "wheel", "keydown"] as const;

type Block = "start" | "nearest";

let stopLastGlide = () => {};

function slowDown(part: number) {
  return 1 - (1 - part) ** 3;
}

function measureEnd(target: Element, block: Block) {
  const start = window.scrollY;
  target.scrollIntoView({ block, behavior: "instant" });
  const end = window.scrollY;
  window.scrollTo({ top: start, behavior: "instant" });
  return end;
}

function isMotionReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function startGlide(target: Element, block: Block) {
  const glide = new AbortController();
  const stop = () => glide.abort();
  stopLastGlide = stop;
  TAKEOVERS.forEach((takeover) =>
    window.addEventListener(takeover, stop, {
      signal: glide.signal,
      passive: true,
    })
  );

  requestAnimationFrame((startTime) => {
    if (glide.signal.aborted) {
      return;
    }
    if (isMotionReduced()) {
      target.scrollIntoView({ block, behavior: "instant" });
      stop();
      return;
    }
    const start = window.scrollY;
    const distance = measureEnd(target, block) - start;
    let place = start;

    function move(time: number) {
      const isMovedByOthers =
        Math.abs(window.scrollY - place) > LARGEST_ROUNDING;
      if (!target.isConnected || isMovedByOthers) {
        stop();
      }
      if (glide.signal.aborted) {
        return;
      }
      const part = Math.min((time - startTime) / GLIDE_TIME, 1);
      window.scrollTo({
        top: start + distance * slowDown(part),
        behavior: "instant",
      });
      place = window.scrollY;
      if (part === 1) {
        stop();
      } else {
        requestAnimationFrame(move);
      }
    }

    requestAnimationFrame(move);
  });
}

export function glideTo(target: Element, block: Block = "start") {
  stopLastGlide();
  startGlide(target, block);
}

export function goToSection(section: HTMLElement) {
  if (window.location.hash !== `#${section.id}`) {
    window.history.pushState(null, "", `#${section.id}`);
  }
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
  glideTo(section);
}
