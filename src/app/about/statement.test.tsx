import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Statement } from "./statement";

describe("Statement", () => {
  it("should say who Sean is in one sentence", () => {
    render(<Statement />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Sean Van Osselaer is a fractional CTO connecting the dots between code, people and strategy",
      })
    ).toBeInTheDocument();
  });

  it("should indent every second line", () => {
    render(<Statement />);

    const lines = Array.from(
      screen.getByRole("heading", { level: 1 }).children,
      (line) => line.className.includes("pl-")
    );
    expect(lines).toEqual([false, true, false, true, false]);
  });

  it("should place the portrait on the circle", () => {
    render(<Statement />);

    expect(
      screen.getByRole("img", { name: "Sean Van Osselaer (SVO)" }).parentElement
    ).toHaveClass("rounded-full", "bg-highlight");
  });
});
