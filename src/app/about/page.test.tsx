import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AboutPage from "./page";
import { faqs } from "./faqs";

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

function getAnswerSwitch(question: string) {
  return screen.getByRole("checkbox", { name: `Show the answer: ${question}` });
}

describe("AboutPage", () => {
  it.each(faqs)(
    "should show the answer to $question when the page loads",
    ({ question, answer }) => {
      render(<AboutPage />);

      expect(screen.getByText(question).nextElementSibling).toHaveTextContent(
        answer
      );
    }
  );

  it.each(faqs)(
    "should let the answer to $question be opened where space is short",
    ({ question }) => {
      render(<AboutPage />);

      expect(getAnswerSwitch(question)).not.toBeChecked();
    }
  );

  it("should open an answer with the Enter key", () => {
    render(<AboutPage />);
    const answerSwitch = getAnswerSwitch("What is a Fractional CTO?");

    fireEvent.keyDown(answerSwitch, { key: "Enter" });

    expect(answerSwitch).toBeChecked();
  });

  it("should leave an answer closed when another key is pressed", () => {
    render(<AboutPage />);
    const answerSwitch = getAnswerSwitch("What is a Fractional CTO?");

    fireEvent.keyDown(answerSwitch, { key: "a" });

    expect(answerSwitch).not.toBeChecked();
  });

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

  it("should show the milestones right after the introduction", () => {
    render(<AboutPage />);

    expect(
      screen.getAllByRole("heading", { level: 2 }).at(0)
    ).toHaveTextContent("What you get, and when");
  });
});
