import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Statement } from "./statement";

describe("Statement", () => {
  it("should say who Sean is in one sentence", () => {
    render(<Statement />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Sean Van Osselaer (SVO) is a fractional CTO connecting the dots between code, people and strategy",
      })
    ).toBeInTheDocument();
  });

  it("should give every line of the sentence its own row", () => {
    render(<Statement />);

    expect(
      Array.from(
        screen.getByRole("heading", { level: 1 }).children,
        ({ className }) => className
      )
    ).toEqual(["block", "block", "block", "block", "block"]);
  });

  it("should place the portrait on the circle", () => {
    render(<Statement />);

    expect(
      screen.getByRole("img", { name: "Sean Van Osselaer (SVO)" })
        .previousElementSibling
    ).toHaveClass("rounded-full", "bg-accent-2");
  });

  it("should write the sentence in the dark blue of the palette", () => {
    render(<Statement />);

    expect(screen.getByRole("heading", { level: 1 }).parentElement).toHaveClass(
      "text-accent-3"
    );
  });
});
