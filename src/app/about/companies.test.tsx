import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Companies } from "./companies";

describe("Companies", () => {
  it("should name every company by its logo", () => {
    render(<Companies />);

    expect(
      screen.getAllByRole("img").map((logo) => logo.getAttribute("alt"))
    ).toEqual([
      "Loc8",
      "Smartpath",
      "Qualis",
      "Sensis",
      "Aconex",
      "MYOB",
      "Aglet",
      "Gild",
      "Onlife",
      "Atlassian",
    ]);
  });

  it("should have a file for every logo", () => {
    render(<Companies />);

    const missing = screen
      .getAllByRole("img")
      .map((logo) => logo.getAttribute("src") as string)
      .filter((path) => !existsSync(join(process.cwd(), "public", path)));
    expect(missing).toEqual([]);
  });

  it("should show the logos in grey on a light and a dark page", () => {
    render(<Companies />);

    expect(screen.getByRole("img", { name: "Loc8" })).toHaveClass(
      "opacity-50",
      "dark:invert"
    );
  });

  it("should centre a logo that is alone on the last row of three", () => {
    render(<Companies />);

    expect(screen.getAllByRole("listitem").at(-1)).toHaveClass(
      "last:[&:nth-child(3n+1)]:col-start-2"
    );
  });

  it("should show the logos without a title", () => {
    render(<Companies />);

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("should tell screen readers what the logos are", () => {
    render(<Companies />);

    expect(
      screen.getByRole("region", {
        name: "Companies I've worked for and with",
      })
    ).toBeInTheDocument();
  });
});
