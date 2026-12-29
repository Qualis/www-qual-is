import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import SocialLinks from "./social-links";

describe("SocialLinks", () => {
  it("should render LinkedIn link", () => {
    render(<SocialLinks location="Footer" />);
    const linkedInLink = screen.getByLabelText("LinkedIn Profile");
    expect(linkedInLink).toBeInTheDocument();
  });

  it("should record LinkedIn clicks as an analytics event with their location", () => {
    render(<SocialLinks location="Navigation" />);

    const linkedInLink = screen.getByLabelText("LinkedIn Profile");
    expect(linkedInLink).toHaveAttribute("data-umami-event", "LinkedIn");
    expect(linkedInLink).toHaveAttribute(
      "data-umami-event-location",
      "Navigation"
    );
  });

  it("should have correct LinkedIn href", () => {
    render(<SocialLinks location="Footer" />);
    const linkedInLink = screen.getByLabelText("LinkedIn Profile");
    expect(linkedInLink).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/5v0/"
    );
  });

  it("should render GitHub link", () => {
    render(<SocialLinks location="Footer" />);
    const githubLink = screen.getByLabelText("GitHub Profile");
    expect(githubLink).toBeInTheDocument();
  });

  it("should have correct GitHub href", () => {
    render(<SocialLinks location="Footer" />);
    const githubLink = screen.getByLabelText("GitHub Profile");
    expect(githubLink).toHaveAttribute("href", "https://github.com/svo");
  });

  it("should open links in new tab", () => {
    render(<SocialLinks location="Footer" />);
    const linkedInLink = screen.getByLabelText("LinkedIn Profile");
    const githubLink = screen.getByLabelText("GitHub Profile");
    expect(linkedInLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("target", "_blank");
  });

  it("should have noopener noreferrer for security", () => {
    render(<SocialLinks location="Footer" />);
    const linkedInLink = screen.getByLabelText("LinkedIn Profile");
    const githubLink = screen.getByLabelText("GitHub Profile");
    expect(linkedInLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("should render SVG icons", () => {
    const { container } = render(<SocialLinks location="Footer" />);
    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(2);
  });

  it("should apply correct CSS classes to container", () => {
    const { container } = render(<SocialLinks location="Footer" />);
    const div = container.firstChild;
    expect(div).toHaveClass("flex", "items-center", "space-x-4");
  });

  it("should enlarge the links around the icons when large targets are asked for", () => {
    render(<SocialLinks location="Footer" hasLargeTargets />);

    screen.getAllByRole("link").forEach((link) => {
      expect(link).toHaveClass("p-3");
      expect(link.querySelector("svg")).toHaveAttribute("width", "20");
    });
  });

  it("should apply correct CSS classes to links", () => {
    render(<SocialLinks location="Footer" />);
    const linkedInLink = screen.getByLabelText("LinkedIn Profile");
    const githubLink = screen.getByLabelText("GitHub Profile");
    expect(linkedInLink).toHaveClass("transition-colors");
    expect(githubLink).toHaveClass("transition-colors");
  });

  it("should take the colour of the place they are in", () => {
    render(<SocialLinks location="Footer" />);

    screen
      .getAllByRole("link")
      .forEach((link) => expect(link.className).not.toMatch(/text-/));
  });
});
