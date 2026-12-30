import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FINISHED_INTRO_SECONDS, NightSkyMotion } from "@/lib/nightSkyMotion";
import { TOUCH_SCREEN } from "@/lib/constants";
import { NightSky } from "./night-sky";
import { paintBackdrop, paintScene } from "./night-sky-painter";

vi.mock("./night-sky-painter", () => ({
  paintBackdrop: vi.fn(() => document.createElement("canvas")),
  paintScene: vi.fn(),
}));

class ControllableObserver {
  static resize: ControllableObserver;
  static view: ControllableObserver;
  static word: ControllableObserver;

  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(
    readonly notify: (
      entries: readonly {
        isIntersecting?: boolean;
        intersectionRatio?: number;
      }[]
    ) => void
  ) {}
}

const frames = new Map<number, FrameRequestCallback>();
const context = { setTransform: vi.fn() };
let sectionArea: DOMRect;
let slotArea: DOMRect;

function preferReducedMotion(isPreferred: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: isPreferred }))
  );
}

function useTouchScreen() {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({ matches: query === TOUCH_SCREEN }))
  );
}

function getScrolledShare(advance: ReturnType<typeof renderSky>["advance"]) {
  playFrameAt(1020);
  return advance.mock.lastCall?.at(4);
}

function reportInView(...views: boolean[]) {
  act(() =>
    ControllableObserver.view.notify(
      views.map((isIntersecting) => ({ isIntersecting }))
    )
  );
}

function reportWordShown(...ratios: number[]) {
  act(() =>
    ControllableObserver.word.notify(
      ratios.map((intersectionRatio) => ({ intersectionRatio }))
    )
  );
}

function reportResize() {
  act(() => ControllableObserver.resize.notify([]));
}

function playFrameAt(time: number) {
  const [request, callback] = [...frames].at(-1) as [
    number,
    FrameRequestCallback,
  ];
  frames.delete(request);
  act(() => callback(time));
}

function getSection(container: HTMLElement) {
  return container.querySelector("section") as HTMLElement;
}

function getCanvas(container: HTMLElement) {
  return container.querySelector("canvas") as HTMLCanvasElement;
}

function renderSky() {
  const view = render(<NightSky>Hello</NightSky>);
  return { ...view, advance: vi.spyOn(NightSkyMotion.prototype, "advance") };
}

beforeEach(() => {
  sectionArea = new DOMRect(0, 65, 1200, 600);
  slotArea = new DOMRect(640, 165, 500, 360);
  vi.clearAllMocks();
  frames.clear();
  preferReducedMotion(false);
  vi.stubGlobal(
    "ResizeObserver",
    class extends ControllableObserver {
      constructor(notify: ControllableObserver["notify"]) {
        super(notify);
        ControllableObserver.resize = this;
      }
    }
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class extends ControllableObserver {
      constructor(
        notify: ControllableObserver["notify"],
        options?: IntersectionObserverInit
      ) {
        super(notify);
        if (options) {
          ControllableObserver.word = this;
        } else {
          ControllableObserver.view = this;
        }
      }
    }
  );
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback: FrameRequestCallback) => {
      const request = frames.size + 1;
      frames.set(request, callback);
      return request;
    })
  );
  vi.stubGlobal(
    "cancelAnimationFrame",
    vi.fn((request: number) => frames.delete(request))
  );
  vi.stubGlobal("devicePixelRatio", 1);
  vi.spyOn(performance, "now").mockReturnValue(1000);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as never
  );
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      return ["SECTION", "CANVAS"].includes(this.tagName)
        ? sectionArea
        : slotArea;
    }
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("NightSky", () => {
  it("should show its text", () => {
    renderSky();

    expect(screen.getByText("Hello")).toBeInTheDocument();
  });

  it("should hide the drawing from screen readers", () => {
    const { container } = renderSky();

    expect(getCanvas(container)).toHaveAttribute("aria-hidden", "true");
  });

  it("should still show its text when the browser cannot draw", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    renderSky();

    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(paintScene).not.toHaveBeenCalled();
  });

  it("should paint the sky before the first frame", () => {
    renderSky();

    expect(paintScene).toHaveBeenCalledTimes(1);
  });

  it("should give the canvas a pixel for every pixel of a sharp screen", () => {
    vi.stubGlobal("devicePixelRatio", 2);

    const { container } = renderSky();

    expect(getCanvas(container)).toHaveProperty("width", 2400);
    expect(getCanvas(container)).toHaveProperty("height", 1200);
  });

  it("should draw no more than twice as sharp on a very sharp screen", () => {
    vi.stubGlobal("devicePixelRatio", 3);

    const { container } = renderSky();

    expect(getCanvas(container)).toHaveProperty("width", 2400);
  });

  it("should tell the shade where the word is", () => {
    const { container } = renderSky();
    const { style } = getSection(container);

    expect(style.getPropertyValue("--word-left")).toBe("640px");
    expect(style.getPropertyValue("--word-top")).toBe("100px");
  });

  describe("playing", () => {
    it("should wait until the sky is in view", () => {
      renderSky();

      expect(frames.size).toBe(0);
    });

    it("should play when the sky is in view", () => {
      const { advance } = renderSky();
      reportInView(true);

      playFrameAt(1020);

      expect(advance).toHaveBeenLastCalledWith(0.02, 0.02, null, 0, 0);
    });

    it("should ask for the next frame after each one", () => {
      renderSky();
      reportInView(true);

      playFrameAt(1020);

      expect(frames.size).toBe(1);
    });

    it("should stop when the sky leaves the view", () => {
      renderSky();
      reportInView(true);

      reportInView(false);

      expect(frames.size).toBe(0);
    });

    it("should follow the latest report when several arrive at once", () => {
      renderSky();

      reportInView(true, false);

      expect(frames.size).toBe(0);
    });

    it("should stop when a report is empty", () => {
      renderSky();
      reportInView(true);

      reportInView();

      expect(frames.size).toBe(0);
    });

    it("should go on where it stopped after a long pause", () => {
      const { advance } = renderSky();
      reportInView(true);

      playFrameAt(9000);

      expect(advance).toHaveBeenLastCalledWith(0.1, 0.1, null, 0, 0);
    });
  });

  describe("intro", () => {
    it("should hold the intro while only an edge of the word shows", () => {
      const { advance } = renderSky();
      reportInView(true);
      reportWordShown(0.1);

      playFrameAt(1020);

      expect(advance.mock.lastCall?.at(3)).toBe(0);
    });

    it("should play the intro once the word shows", () => {
      const { advance } = renderSky();
      reportInView(true);
      reportWordShown(0.4);

      playFrameAt(1020);

      expect(advance.mock.lastCall?.at(3)).toBe(0.02);
    });

    it("should go on with the intro when the word leaves the view", () => {
      const { advance } = renderSky();
      reportInView(true);
      reportWordShown(0.4);
      reportWordShown(0);

      playFrameAt(1020);

      expect(advance.mock.lastCall?.at(3)).toBe(0.02);
    });
  });

  describe("resizing", () => {
    it("should chart the sky again when its size changes", () => {
      renderSky();
      sectionArea = new DOMRect(0, 65, 800, 600);

      reportResize();

      expect(paintBackdrop).toHaveBeenCalledTimes(2);
      expect(paintScene).toHaveBeenCalledTimes(2);
    });

    it("should chart the sky again when only the word moves", () => {
      renderSky();
      slotArea = new DOMRect(640, 200, 500, 360);

      reportResize();

      expect(paintBackdrop).toHaveBeenCalledTimes(2);
    });

    it("should keep the sky when nothing has changed", () => {
      renderSky();

      reportResize();

      expect(paintBackdrop).toHaveBeenCalledTimes(1);
    });

    it.each([
      ["width", new DOMRect(0, 65, 0, 600)],
      ["height", new DOMRect(0, 65, 1200, 0)],
    ])("should keep the sky when its %s is gone", (_side, area) => {
      renderSky();
      sectionArea = area;

      reportResize();

      expect(paintBackdrop).toHaveBeenCalledTimes(1);
    });

    it("should not chart a sky that starts without a size", () => {
      sectionArea = new DOMRect(0, 0, 0, 0);

      renderSky();

      expect(paintBackdrop).not.toHaveBeenCalled();
    });

    it("should play without painting while the sky has no size", () => {
      sectionArea = new DOMRect(0, 0, 0, 0);
      renderSky();
      reportInView(true);

      playFrameAt(1020);

      expect(paintScene).not.toHaveBeenCalled();
    });

    it("should chart the sky once it gets a size", () => {
      sectionArea = new DOMRect(0, 0, 0, 0);
      renderSky();
      sectionArea = new DOMRect(0, 65, 1200, 600);

      reportResize();

      expect(paintBackdrop).toHaveBeenCalledTimes(1);
      expect(paintScene).toHaveBeenCalledTimes(1);
    });
  });

  describe("pointer", () => {
    it("should follow a mouse over the sky", () => {
      const { container, advance } = renderSky();
      reportInView(true);

      fireEvent.pointerMove(getSection(container), {
        clientX: 300,
        clientY: 265,
        pointerType: "mouse",
      });
      playFrameAt(1020);

      expect(advance.mock.lastCall?.at(2)).toEqual({
        x: 300,
        y: 200,
        isHovering: true,
        shownUntil: Infinity,
      });
    });

    it("should follow the mouse on a sky that lags behind the page", () => {
      const { container, advance } = renderSky();
      reportInView(true);
      vi.spyOn(
        container.querySelector("canvas") as HTMLCanvasElement,
        "getBoundingClientRect"
      ).mockReturnValue(new DOMRect(0, 165, 1000, 600));

      fireEvent.pointerMove(getSection(container), {
        clientX: 300,
        clientY: 265,
        pointerType: "mouse",
      });
      playFrameAt(1020);

      expect(advance.mock.lastCall?.at(2)).toMatchObject({ x: 300, y: 100 });
    });

    it("should let go of a mouse that leaves", () => {
      const { container, advance } = renderSky();
      reportInView(true);
      fireEvent.pointerMove(getSection(container), { pointerType: "mouse" });

      fireEvent.pointerLeave(getSection(container));
      playFrameAt(1020);

      expect(advance.mock.lastCall?.at(2)).toMatchObject({
        isHovering: false,
        shownUntil: 0,
      });
    });

    it("should show where a finger touched for two seconds", () => {
      const { container, advance } = renderSky();
      reportInView(true);

      fireEvent.pointerDown(getSection(container), { pointerType: "touch" });
      fireEvent.pointerLeave(getSection(container));
      playFrameAt(1020);

      expect(advance.mock.lastCall?.at(2)).toMatchObject({
        isHovering: false,
        shownUntil: 2,
      });
    });

    it("should ignore a pointer that leaves without having moved", () => {
      const { container, advance } = renderSky();
      reportInView(true);

      fireEvent.pointerLeave(getSection(container));
      playFrameAt(1020);

      expect(advance.mock.lastCall?.at(2)).toBeNull();
    });
  });

  describe("scrolling", () => {
    beforeEach(() => {
      useTouchScreen();
      vi.stubGlobal("innerHeight", 400);
    });

    it("should follow how far the word has come into view on a touch screen", () => {
      const { advance } = renderSky();
      reportInView(true);

      fireEvent.scroll(window);

      expect(getScrolledShare(advance)).toBeCloseTo(0.625);
    });

    it("should follow the word on a sky that lags behind the page", () => {
      const { container, advance } = renderSky();
      reportInView(true);
      getCanvas(container).getBoundingClientRect = () =>
        new DOMRect(0, 95, 1200, 600);

      fireEvent.scroll(window);

      expect(getScrolledShare(advance)).toBeCloseTo(0.375);
    });

    it("should wait for the first scroll", () => {
      const { advance } = renderSky();
      reportInView(true);

      expect(getScrolledShare(advance)).toBe(0);
    });

    it("should not follow the scroll with a mouse", () => {
      preferReducedMotion(false);
      const { advance } = renderSky();
      reportInView(true);

      fireEvent.scroll(window);

      expect(getScrolledShare(advance)).toBe(0);
    });

    it("should add no stars to the sky with a mouse", () => {
      preferReducedMotion(false);
      renderSky();

      expect(vi.mocked(paintScene).mock.lastCall?.at(2)).toMatchObject({
        path: [],
      });
    });

    it("should stop following the scroll when it is removed", () => {
      const removeListener = vi.spyOn(window, "removeEventListener");
      const { unmount } = renderSky();

      unmount();

      expect(removeListener).toHaveBeenCalledWith(
        "scroll",
        expect.any(Function)
      );
    });
  });

  describe("reduced motion", () => {
    beforeEach(() => preferReducedMotion(true));

    it("should show the finished sky", () => {
      const advance = vi.spyOn(NightSkyMotion.prototype, "advance");

      render(<NightSky>Hello</NightSky>);

      expect(advance).toHaveBeenCalledWith(
        0,
        0,
        null,
        FINISHED_INTRO_SECONDS,
        0
      );
    });

    it("should not play", () => {
      renderSky();

      expect(ControllableObserver.view.observe).not.toHaveBeenCalled();
      expect(frames.size).toBe(0);
    });

    it("should still redraw the sky when its size changes", () => {
      renderSky();
      sectionArea = new DOMRect(0, 65, 800, 600);

      reportResize();

      expect(paintScene).toHaveBeenCalledTimes(2);
    });
  });

  it("should stop watching its size before it leaves the page", () => {
    const { container, unmount } = renderSky();
    const section = getSection(container);
    const wasOnPage: boolean[] = [];
    ControllableObserver.resize.disconnect.mockImplementation(() =>
      wasOnPage.push(section.isConnected)
    );

    unmount();

    expect(wasOnPage).toEqual([true]);
  });

  it("should stop everything when it is removed", () => {
    const { unmount } = renderSky();
    reportInView(true);

    unmount();

    expect(frames.size).toBe(0);
    expect(ControllableObserver.view.disconnect).toHaveBeenCalled();
    expect(ControllableObserver.resize.disconnect).toHaveBeenCalled();
  });
});
