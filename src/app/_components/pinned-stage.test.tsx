import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { PinnedStage } from "./pinned-stage";

class ControllableResizeObserver {
  static latest: ControllableResizeObserver;

  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(readonly notify: () => void) {
    ControllableResizeObserver.latest = this;
  }
}

function placeElement(name: string, top: number, height: number) {
  vi.spyOn(screen.getByTestId(name), "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, top, 1000, height)
  );
}

function renderStage() {
  return render(
    <>
      <PinnedStage>
        <section data-testid="scene">
          <button>Reach out</button>
        </section>
      </PinnedStage>
      <section data-testid="next" />
    </>
  );
}

function getStage() {
  return screen.getByTestId("scene").parentElement as HTMLElement;
}

function scrollNextSectionTo(top: number) {
  placeElement("scene", 100, 400);
  placeElement("next", top, 900);
  fireEvent.scroll(window);
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", ControllableResizeObserver);
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PinnedStage", () => {
  it.each([
    ["nothing", 500, "0.000"],
    ["half", 300, "0.500"],
    ["everything", 50, "1.000"],
  ])(
    "should tell when the next section covers %s of the scene",
    (_, top, share) => {
      renderStage();

      scrollNextSectionTo(top);

      expect(getStage().style.getPropertyValue("--covered")).toBe(share);
    }
  );

  it("should count the scene as uncovered when no section follows", () => {
    render(
      <PinnedStage>
        <section data-testid="scene" />
      </PinnedStage>
    );

    expect(getStage().style.getPropertyValue("--covered")).toBe("0.000");
  });

  it("should keep up with the height of the scene", () => {
    renderStage();
    vi.spyOn(
      screen.getByTestId("scene"),
      "offsetHeight",
      "get"
    ).mockReturnValue(640);

    act(() => ControllableResizeObserver.latest.notify());

    expect(getStage().style.getPropertyValue("--scene-height")).toBe("640px");
  });

  it("should go back to the top when the keyboard reaches a covered button", () => {
    renderStage();
    scrollNextSectionTo(200);

    fireEvent.focusIn(screen.getByRole("button"));

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0 });
  });

  it("should stay in place when the keyboard reaches a button that is not covered", () => {
    renderStage();
    scrollNextSectionTo(500);

    fireEvent.focusIn(screen.getByRole("button"));

    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("should stop following the scroll when it leaves the page", () => {
    const { unmount } = renderStage();
    const stage = getStage();
    scrollNextSectionTo(300);

    unmount();
    fireEvent.scroll(window);

    expect(stage.style.getPropertyValue("--covered")).toBe("0.500");
    expect(ControllableResizeObserver.latest.disconnect).toHaveBeenCalled();
  });
});
