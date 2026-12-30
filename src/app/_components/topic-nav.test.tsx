import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TopicNav } from "./topic-nav";

describe("TopicNav", () => {
  it("should link to all posts and to each topic", () => {
    render(<TopicNav topics={["engineer", "lead"]} currentTopic="lead" />);

    const links = screen
      .getAllByRole("link")
      .map((link) => [link.textContent, link.getAttribute("href")]);

    expect(links).toEqual([
      ["All posts", "/blog"],
      ["engineer", "/blog/engineer"],
      ["lead", "/blog/lead"],
    ]);
  });

  it("should mark only the current topic as the current page", () => {
    render(<TopicNav topics={["engineer", "lead"]} currentTopic="lead" />);

    const current = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "page");

    expect(current.map((link) => link.textContent)).toEqual(["lead"]);
  });
});
