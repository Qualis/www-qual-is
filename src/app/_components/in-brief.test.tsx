import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { InBrief } from "./in-brief";

describe("InBrief", () => {
  it("should show the summary under its own heading", () => {
    render(<InBrief text="The whole argument." />);

    expect(screen.getByRole("region", { name: "In brief" })).toHaveTextContent(
      "The whole argument."
    );
  });

  it("should show nothing when the post has no summary", () => {
    const { container } = render(<InBrief />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should give its heading the colour of the topic", () => {
    render(<InBrief text="The whole argument." />);

    expect(screen.getByRole("heading", { name: "In brief" })).toHaveClass(
      "topic-heading"
    );
  });
});
