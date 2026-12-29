import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthorBox } from "./author-box";

const siteAuthor = { name: "SVO", picture: "/assets/blog/authors/svo.png" };

describe("AuthorBox", () => {
  it("should introduce the site author by name", () => {
    render(<AuthorBox author={siteAuthor} />);

    expect(
      screen.getByRole("complementary", { name: "About the author" })
    ).toHaveTextContent(/^Sean Van Osselaer \(SVO\)/);
  });

  it("should say what the site author does", () => {
    render(<AuthorBox author={siteAuthor} />);

    expect(screen.getByText(/fractional CTO/i)).toBeInTheDocument();
  });

  it("should link to the about page", () => {
    render(<AuthorBox author={siteAuthor} />);

    expect(
      screen.getByRole("link", { name: "Sean Van Osselaer (SVO)" })
    ).toHaveAttribute("href", "/about");
  });

  it("should name the site author only once", () => {
    render(<AuthorBox author={siteAuthor} />);

    expect(screen.getAllByText(/Sean Van Osselaer/)).toHaveLength(1);
  });

  it("should hide the photo from screen readers when the name is beside it", () => {
    const { container } = render(<AuthorBox author={siteAuthor} />);

    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("should render nothing when someone else wrote the post", () => {
    const { container } = render(
      <AuthorBox author={{ ...siteAuthor, name: "Guest Writer" }} />
    );

    expect(container).toBeEmptyDOMElement();
  });
});
