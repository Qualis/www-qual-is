import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { FIELD_SIZE, FIELD_STARS, getNeighbours } from "@/lib/starField";
import type { FieldStar } from "@/lib/starField";
import { ClosingSection } from "./closing-section";

function renderSection(pickCount = 0) {
  const onReachOut = vi.fn();
  const reachOutRef = React.createRef<HTMLButtonElement>();
  const view = render(
    <ClosingSection
      pickCount={pickCount}
      onReachOut={onReachOut}
      reachOutRef={reachOutRef}
    />
  );
  return { ...view, onReachOut, reachOutRef };
}

const firstStar = FIELD_STARS.at(0) as FieldStar;
const secondStar = getNeighbours(firstStar, 1).at(0) as FieldStar;

function moveTo({ x, y }: { x: number; y: number }, pointerType = "mouse") {
  const section = screen.getByRole("region");
  vi.spyOn(section, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, FIELD_SIZE.width, FIELD_SIZE.height)
  );
  fireEvent(
    section,
    new PointerEvent("pointermove", {
      bubbles: true,
      clientX: x,
      clientY: y,
      pointerType,
    })
  );
}

function getTrail(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll("path[pathLength='1']"),
    (line) => line.getAttribute("d")
  );
}

function getPointerLine(container: HTMLElement) {
  return container.querySelector("svg > path.opacity-70");
}

describe("ClosingSection", () => {
  it("should name the section by its heading", () => {
    renderSection();

    expect(
      screen.getByRole("region", {
        name: "Ready to scale your engineering team?",
      })
    ).toContainElement(screen.getByRole("heading", { level: 2 }));
  });

  it("should be orange", () => {
    renderSection();

    expect(screen.getByRole("region")).toHaveClass("bg-emphasis");
  });

  it("should not mention the message before a pick", () => {
    renderSection();

    expect(screen.queryByText(/in your message$/)).not.toBeInTheDocument();
  });

  it("should count the picks next to the button", () => {
    renderSection(1);

    expect(
      screen.getByRole("button", { name: "Reach out" }).parentElement
    ).toHaveTextContent("1 pick in your message");
  });

  it("should keep the same button when a problem is picked", () => {
    const { rerender, reachOutRef } = renderSection();
    const button = screen.getByRole("button", { name: "Reach out" });

    rerender(
      <ClosingSection
        pickCount={1}
        onReachOut={vi.fn()}
        reachOutRef={reachOutRef}
      />
    );

    expect(screen.getByRole("button", { name: "Reach out" })).toBe(button);
  });

  it("should tell when the visitor wants to reach out", () => {
    const { onReachOut } = renderSection();

    fireEvent.click(screen.getByRole("button", { name: "Reach out" }));

    expect(onReachOut).toHaveBeenCalledOnce();
  });

  it("should hand over the button so that it can be watched", () => {
    const { reachOutRef } = renderSection();

    expect(reachOutRef.current).toBe(
      screen.getByRole("button", { name: "Reach out" })
    );
  });

  it("should turn both buttons yellow on hover", () => {
    renderSection();

    expect(screen.getByRole("button", { name: "Reach out" })).toHaveClass(
      "hover:bg-highlight"
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveClass(
      "hover:bg-highlight"
    );
  });

  it("should hide the pattern from screen readers", () => {
    const { container } = renderSection();

    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
  });

  it("should show no lines before the pointer comes", () => {
    const { container } = renderSection();

    expect(getTrail(container)).toEqual([]);
  });

  it("should connect the first star to its neighbours", () => {
    const { container } = renderSection();

    moveTo(firstStar);

    expect(getTrail(container)).toHaveLength(3);
  });

  it("should connect the stars that the pointer passes", () => {
    const { container } = renderSection();

    moveTo(firstStar);
    moveTo(secondStar);

    expect(getTrail(container).at(-1)).toBe(
      `M${firstStar.x} ${firstStar.y}L${secondStar.x} ${secondStar.y}`
    );
  });

  it("should add nothing while the pointer stays near the same star", () => {
    const { container } = renderSection();

    moveTo(firstStar);
    moveTo(firstStar);

    expect(getTrail(container)).toHaveLength(3);
  });

  it("should add nothing where there are no stars", () => {
    const { container } = renderSection();

    moveTo({ x: -500, y: -500 });

    expect(getTrail(container)).toEqual([]);
  });

  it("should drop the oldest lines of a long trail", () => {
    const { container } = renderSection();

    FIELD_STARS.slice(0, 30).forEach((star) => moveTo(star));

    expect(getTrail(container)).toHaveLength(16);
  });

  it("should connect a mouse to the star next to it", () => {
    const { container } = renderSection();

    moveTo(firstStar);

    expect(getPointerLine(container)).toBeInTheDocument();
  });

  it("should not leave a line at the place of a tap", () => {
    const { container } = renderSection();

    moveTo(firstStar, "touch");

    expect(getPointerLine(container)).not.toBeInTheDocument();
  });

  it("should let go of the mouse when it leaves", () => {
    const { container } = renderSection();
    moveTo(firstStar);

    fireEvent.pointerLeave(screen.getByRole("region"));

    expect(getPointerLine(container)).not.toBeInTheDocument();
  });

  it("should hide the lines when reduced motion is requested", () => {
    const { container } = renderSection();

    moveTo(firstStar);

    expect(
      container.querySelector("path[pathLength='1']")?.closest("svg")
    ).toHaveClass("motion-reduce:hidden");
  });
});
