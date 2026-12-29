import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AboutPage from "./page";

vi.mock("../_components/modal/contact-modal", () => ({
  ContactModal: ({
    isOpen,
    onClose,
  }: {
    isOpen: boolean;
    onClose: () => void;
  }) => (
    <div data-testid="contact-modal" data-open={isOpen}>
      <button onClick={onClose}>Close Modal</button>
    </div>
  ),
}));

function getReachOut(location: string) {
  return screen
    .getAllByRole("button", { name: /reach out/i })
    .find(
      ({ dataset }) => dataset.umamiEventLocation === location
    ) as HTMLElement;
}

describe("AboutPage", () => {
  it("should offer to reach out right after the introduction", () => {
    render(<AboutPage />);

    expect(getReachOut("About introduction").closest("section")).toBe(
      screen.getByRole("heading", { level: 1 }).closest("section")
    );
  });

  it.each(["About introduction", "About"])(
    "should open the contact dialog from the button recorded as '%s'",
    (location) => {
      render(<AboutPage />);

      fireEvent.click(getReachOut(location));

      expect(screen.getByTestId("contact-modal")).toHaveAttribute(
        "data-open",
        "true"
      );
    }
  );

  it("should close the contact dialog", () => {
    render(<AboutPage />);
    fireEvent.click(getReachOut("About"));

    fireEvent.click(screen.getByText("Close Modal"));

    expect(screen.getByTestId("contact-modal")).toHaveAttribute(
      "data-open",
      "false"
    );
  });

  it("should make the milestones the first titled section", () => {
    render(<AboutPage />);

    expect(
      screen.getAllByRole("heading", { level: 2 }).at(0)
    ).toHaveTextContent("What you get, and when");
  });

  it("should end with the orange band of the homepage", () => {
    render(<AboutPage />);

    expect(
      screen.getByRole("region", {
        name: "Ready to transform your engineering organization?",
      })
    ).toHaveClass("bg-emphasis");
  });

  it("should set the technical expertise apart on light grey", () => {
    render(<AboutPage />);

    expect(
      screen.getByRole("region", { name: "Technical Expertise" })
    ).toHaveClass("bg-quiet");
  });

  it("should back the introduction with results", () => {
    render(<AboutPage />);

    expect(
      screen.getByText(/took over from 20 contractors.*to 78% in one quarter/)
    ).toBeInTheDocument();
  });

  it("should list the expertise without trailing off", () => {
    render(<AboutPage />);

    expect(
      screen.getByRole("region", { name: "Technical Expertise" })
    ).not.toHaveTextContent("...");
  });

  it("should say that the work is in Australia and overseas", () => {
    render(<AboutPage />);

    expect(
      screen.getByText(
        /fractional CTO based in Australia, I provide companies here and overseas/
      )
    ).toBeInTheDocument();
  });
});
