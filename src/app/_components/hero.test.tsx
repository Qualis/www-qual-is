import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Hero } from "./hero";

vi.mock("./modal/contact-modal", () => ({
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

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

describe("Hero", () => {
  it("should render main heading", () => {
    render(<Hero />);

    expect(
      screen.getByText(/Connecting the Dots:/i, { exact: false })
    ).toBeInTheDocument();
    expect(screen.getByText(/Decoding Complexity/i)).toBeInTheDocument();
  });

  it("should introduce the author by name, role and country", () => {
    render(<Hero />);

    expect(
      screen.getByText(
        /^I'm Sean Van Osselaer \(SVO\), a fractional CTO based in Australia\./
      )
    ).toBeInTheDocument();
  });

  it("should render 'Reach out' button", () => {
    render(<Hero />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    expect(reachOutButton).toBeInTheDocument();
  });

  it("should record hero 'Reach out' clicks as an analytics event", () => {
    render(<Hero />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    expect(reachOutButton).toHaveAttribute("data-umami-event", "Reach out");
    expect(reachOutButton).toHaveAttribute("data-umami-event-location", "Hero");
  });

  it("should render 'How I help' link", () => {
    render(<Hero />);

    const servicesLink = screen.getByText("How I help");
    expect(servicesLink).toBeInTheDocument();
    expect(servicesLink.closest("a")).toHaveAttribute("href", "/#services");
  });

  it("should render ContactModal component", () => {
    render(<Hero />);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toBeInTheDocument();
  });

  it("should initialize ContactModal as closed", () => {
    render(<Hero />);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toHaveAttribute("data-open", "false");
  });

  it("should open ContactModal when 'Reach out' button is clicked", () => {
    render(<Hero />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    fireEvent.click(reachOutButton);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toHaveAttribute("data-open", "true");
  });

  it("should close ContactModal when close button is clicked", () => {
    render(<Hero />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    fireEvent.click(reachOutButton);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toHaveAttribute("data-open", "true");

    const closeButton = screen.getByText("Close Modal");
    fireEvent.click(closeButton);

    expect(contactModal).toHaveAttribute("data-open", "false");
  });

  it("should not add an arrow to its buttons", () => {
    render(<Hero />);

    expect(screen.getByRole("button", { name: "Reach out" })).toHaveTextContent(
      /^Reach out$/
    );
  });

  it("should set the heading and the sky in one section", () => {
    const { container } = render(<Hero />);

    const section = container.querySelector("section");
    expect(section).toContainElement(
      screen.getByRole("heading", {
        name: "Connecting the Dots: Decoding Complexity with Code, People & Strategy",
      })
    );
    expect(section?.querySelector("canvas")).toBeInTheDocument();
  });

  it("should highlight part of the heading", () => {
    render(<Hero />);

    expect(screen.getByText("Decoding Complexity")).toHaveClass(
      "text-highlight"
    );
  });
});
