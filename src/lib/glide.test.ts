import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { glideTo, goToSection } from "./glide";

const START = 100;
const END = 700;
const HALFWAY = 625;

let frames: FrameRequestCallback[];
let place: number;
let section: HTMLElement;

function showFrame(time: number) {
  frames.splice(0).forEach((frame) => frame(time));
}

function preferReducedMotion(isPreferred: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: isPreferred }));
}

beforeEach(() => {
  frames = [];
  place = START;
  section = document.createElement("section");
  section.id = "part";
  document.body.append(section);
  section.scrollIntoView = vi.fn(() => {
    place = END;
  });
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) =>
    frames.push(frame)
  );
  vi.spyOn(window, "scrollY", "get").mockImplementation(() => place);
  vi.spyOn(window, "scrollTo").mockImplementation(((to: ScrollToOptions) => {
    place = to.top as number;
  }) as typeof window.scrollTo);
  preferReducedMotion(false);
});

afterEach(() => {
  section.remove();
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("glideTo", () => {
  it("should not have moved in the first frame", () => {
    glideTo(section);

    showFrame(0);

    expect(place).toBe(START);
  });

  it("should slow down on the way", () => {
    glideTo(section);

    showFrame(0);
    showFrame(250);

    expect(place).toBe(HALFWAY);
  });

  it("should end at the target", () => {
    glideTo(section);

    showFrame(0);
    showFrame(600);

    expect(place).toBe(END);
  });

  it("should ask for no more frames at the end", () => {
    glideTo(section);

    showFrame(0);
    showFrame(600);

    expect(frames).toEqual([]);
  });

  it("should put the top of the target at the top by default", () => {
    glideTo(section);

    showFrame(0);

    expect(section.scrollIntoView).toHaveBeenCalledWith({
      block: "start",
      behavior: "instant",
    });
  });

  it("should move only as far as needed when asked to", () => {
    glideTo(section, "nearest");

    showFrame(0);

    expect(section.scrollIntoView).toHaveBeenCalledWith({
      block: "nearest",
      behavior: "instant",
    });
  });

  it.each(["popstate", "pointerdown", "wheel", "keydown"])(
    "should stop on %s",
    (takeover) => {
      glideTo(section);
      showFrame(0);
      showFrame(250);

      window.dispatchEvent(new Event(takeover));
      showFrame(400);

      expect(place).toBe(HALFWAY);
    }
  );

  it("should stop when something else moves the page", () => {
    glideTo(section);
    showFrame(0);
    showFrame(250);

    place = START;
    showFrame(400);

    expect(place).toBe(START);
  });

  it("should not start when the visitor goes back before the first frame", () => {
    glideTo(section);

    window.dispatchEvent(new Event("popstate"));
    showFrame(0);

    expect(section.scrollIntoView).not.toHaveBeenCalled();
  });

  it("should stop when the target leaves the page", () => {
    glideTo(section);
    showFrame(0);

    section.remove();
    showFrame(250);

    expect(place).toBe(START);
  });

  it("should replace a glide that is still going", () => {
    glideTo(section);
    showFrame(0);

    glideTo(section);
    showFrame(100);

    expect(frames).toHaveLength(1);
  });

  it("should jump in the first frame when reduced motion is preferred", () => {
    preferReducedMotion(true);
    glideTo(section);

    showFrame(0);

    expect(place).toBe(END);
  });

  it("should not jump before the page is laid out when reduced motion is preferred", () => {
    preferReducedMotion(true);

    glideTo(section);

    expect(place).toBe(START);
  });
});

describe("goToSection", () => {
  it("should glide to the section", () => {
    goToSection(section);

    showFrame(0);
    showFrame(600);

    expect(place).toBe(END);
  });

  it("should put the section in the address", () => {
    goToSection(section);

    expect(window.location.hash).toBe("#part");
  });

  it("should add no history entry when the section is already in the address", () => {
    goToSection(section);
    const entriesBefore = window.history.length;

    goToSection(section);

    expect(window.history.length).toBe(entriesBefore);
  });

  it("should move keyboard focus to the section", () => {
    goToSection(section);

    expect(document.activeElement).toBe(section);
  });
});
