import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { faqs } from "./faqs";
import { Questions } from "./questions";

const [first, second] = faqs.map(({ question }) => question) as [
  string,
  string,
];

function getSwitch(question: string) {
  return screen.getByRole("checkbox", { name: `Show the answer: ${question}` });
}

function getCard(question: string) {
  return getSwitch(question).parentElement as HTMLElement;
}

function pointAt(question: string, pointerType = "mouse") {
  fireEvent.pointerEnter(getCard(question), { pointerType });
}

function waitForHover() {
  act(() => vi.advanceTimersByTime(200));
}

function isOpenByHover(question: string) {
  return getCard(question).hasAttribute("data-open");
}

describe("Questions", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should write the questions in the darkest blue, and in white in dark mode", () => {
    render(<Questions />);

    screen
      .getAllByRole("heading", { level: 3 })
      .forEach((question) =>
        expect(question).toHaveClass("text-accent-3", "dark:text-accent-1")
      );
  });

  it.each(faqs)("should answer $question", ({ question, answer }) => {
    render(<Questions />);

    expect(getCard(question)).toHaveTextContent(answer);
  });

  it.each(faqs)(
    "should keep the answer to $question closed",
    ({ question }) => {
      render(<Questions />);

      expect(getSwitch(question)).not.toBeChecked();
    }
  );

  it("should open an answer when its question is clicked", () => {
    render(<Questions />);

    fireEvent.click(getSwitch(first));

    expect(getSwitch(first)).toBeChecked();
  });

  it("should open an answer with the Enter key", () => {
    render(<Questions />);

    fireEvent.keyDown(getSwitch(first), { key: "Enter" });

    expect(getSwitch(first)).toBeChecked();
  });

  it("should leave an answer closed when another key is pressed", () => {
    render(<Questions />);

    fireEvent.keyDown(getSwitch(first), { key: "a" });

    expect(getSwitch(first)).not.toBeChecked();
  });

  it("should open an answer when the mouse rests on its question", () => {
    render(<Questions />);

    pointAt(first);
    waitForHover();

    expect(isOpenByHover(first)).toBe(true);
  });

  it("should not open an answer that the mouse only passes", () => {
    render(<Questions />);

    pointAt(first);
    fireEvent.pointerLeave(getCard(first));
    waitForHover();

    expect(isOpenByHover(first)).toBe(false);
  });

  it("should not treat a tap as hovering", () => {
    render(<Questions />);

    pointAt(first, "touch");
    waitForHover();

    expect(isOpenByHover(first)).toBe(false);
  });

  it("should keep an answer open while the mouse moves to the next question, so that nothing jumps", () => {
    render(<Questions />);
    pointAt(first);
    waitForHover();

    fireEvent.pointerLeave(getCard(first), { relatedTarget: getCard(second) });
    pointAt(second);
    waitForHover();

    expect(isOpenByHover(first)).toBe(true);
  });

  it("should close the answers when the mouse leaves the questions", () => {
    render(<Questions />);
    pointAt(first);
    waitForHover();

    fireEvent.pointerLeave(getCard(first).parentElement as HTMLElement);

    expect(isOpenByHover(first)).toBe(false);
  });

  it("should close an answer under the mouse when it is clicked shut", () => {
    render(<Questions />);
    pointAt(first);
    waitForHover();
    fireEvent.click(getSwitch(first));

    fireEvent.click(getSwitch(first));

    expect(isOpenByHover(first)).toBe(false);
  });

  it("should link the answer on full-time hiring to the post on costs", () => {
    render(<Questions />);

    const card = getCard("How does fractional CTO work vs full-time hiring?");
    expect(
      within(card).getByRole("link", {
        name: "Compare what each costs",
        hidden: true,
      })
    ).toHaveAttribute("href", "/posts/fractional-or-full-time-cto");
  });

  it("should not add a link to an answer that has none", () => {
    render(<Questions />);

    expect(
      within(getCard(first)).queryByRole("link", { hidden: true })
    ).not.toBeInTheDocument();
  });
});
