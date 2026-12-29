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

  it("should show the companies right after the introduction", () => {
    render(<AboutPage />);

    expect(
      screen.getAllByRole("heading", { level: 2 }).at(0)
    ).toHaveTextContent("Companies I've worked for and with");
  });

  it("should end with the orange band of the homepage", () => {
    render(<AboutPage />);

    expect(
      screen.getByRole("region", {
        name: "Ready to transform your engineering organization?",
      })
    ).toHaveClass("bg-emphasis");
  });
});
