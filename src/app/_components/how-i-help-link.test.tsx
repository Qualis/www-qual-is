import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { goToSection } from "@/lib/glide";
import { HowIHelpLink } from "./how-i-help-link";

const stopNextNavigation = vi.fn();

vi.mock("@/lib/glide", () => ({ goToSection: vi.fn() }));

vi.mock("next/link", () => ({
  default: ({
    onNavigate,
    onClick,
    ...link
  }: React.ComponentProps<"a"> & {
    onNavigate: (navigation: { preventDefault: () => void }) => void;
  }) => (
    <a
      {...link}
      onClick={(click) => {
        click.preventDefault();
        onClick?.(click);
        onNavigate({ preventDefault: stopNextNavigation });
      }}
    />
  ),
}));

function pickHowIHelp() {
  fireEvent.click(screen.getByRole("link", { name: "How I help" }));
}

describe("HowIHelpLink", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should point to the services on the homepage", () => {
    render(<HowIHelpLink className="" />);

    expect(screen.getByRole("link", { name: "How I help" })).toHaveAttribute(
      "href",
      "/#services"
    );
  });

  it("should glide to the services when they are on the page", () => {
    render(
      <>
        <HowIHelpLink className="" />
        <section id="services" data-testid="services" />
      </>
    );

    pickHowIHelp();

    expect(goToSection).toHaveBeenCalledExactlyOnceWith(
      screen.getByTestId("services")
    );
  });

  it("should not load the homepage again when the services are on the page", () => {
    render(
      <>
        <HowIHelpLink className="" />
        <section id="services" />
      </>
    );

    pickHowIHelp();

    expect(stopNextNavigation).toHaveBeenCalledOnce();
  });

  it("should open the homepage from another page", () => {
    render(<HowIHelpLink className="" />);

    pickHowIHelp();

    expect(stopNextNavigation).not.toHaveBeenCalled();
  });

  it("should tell the menu that it was picked", () => {
    const closeMenu = vi.fn();
    render(<HowIHelpLink className="" onClick={closeMenu} />);

    pickHowIHelp();

    expect(closeMenu).toHaveBeenCalledOnce();
  });
});
