import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { HouseIcon } from "./house-icon";

describe("HouseIcon", () => {
  it("should draw a solid house", () => {
    const { container } = render(<HouseIcon />);

    expect(container.querySelector("svg")).toHaveAttribute(
      "fill",
      "currentColor"
    );
  });

  it("should stay silent for screen readers, as the site name is next to it", () => {
    const { container } = render(<HouseIcon />);

    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
  });
});
