import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PostTitle } from "./post-title";

describe("PostTitle", () => {
  it("should show the title as the main heading", () => {
    render(<PostTitle>Start Your Command-Line Friendship</PostTitle>);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Start Your Command-Line Friendship"
    );
  });

  it("should be larger than the text of the post on a phone", () => {
    render(<PostTitle>Test Title</PostTitle>);

    expect(screen.getByRole("heading", { level: 1 })).toHaveClass(
      "text-[1.75rem]"
    );
  });

  it("should not break a line at a hyphen", () => {
    render(<PostTitle>Start Your Command-Line Friendship</PostTitle>);

    expect(screen.getByText("Command-Line")).toHaveClass("whitespace-nowrap");
  });
});
