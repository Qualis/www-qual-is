import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, fireEvent, within } from "@testing-library/react";
import { challenges } from "./challenges";

vi.mock("./modal/contact-modal", () => ({
  ContactModal: ({
    isOpen,
    onClose,
    picks,
  }: {
    isOpen: boolean;
    onClose: () => void;
    picks: readonly string[];
  }) => (
    <div
      data-testid="contact-modal"
      data-open={isOpen}
      data-picks={picks.join("|")}
    >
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

class ControllableIntersectionObserver {
  static latest: ControllableIntersectionObserver;

  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(
    readonly notify: (
      entries: readonly Pick<IntersectionObserverEntry, "isIntersecting">[]
    ) => void
  ) {
    ControllableIntersectionObserver.latest = this;
  }
}

const problems = challenges.flatMap((challenge) =>
  challenge.problems.map(({ text }) => text)
);
const FIRST_PROBLEM = problems.at(0) as string;
const LAST_PROBLEM = problems.at(-1) as string;

let Services: typeof import("./services").Services;

function pick(...names: string[]) {
  names.forEach((name) =>
    fireEvent.click(screen.getByRole("button", { name }))
  );
}

function getClosingBox() {
  return screen
    .getByRole("heading", { name: "Ready to scale your engineering team?" })
    .closest("div") as HTMLElement;
}

function getBar() {
  return screen.getByText(/in your message$/).parentElement;
}

function showClosingButton(isIntersecting: boolean) {
  act(() =>
    ControllableIntersectionObserver.latest.notify([{ isIntersecting }])
  );
}

beforeEach(async () => {
  vi.stubGlobal("IntersectionObserver", ControllableIntersectionObserver);
  Element.prototype.scrollIntoView = vi.fn();
  vi.resetModules();
  ({ Services } = await import("./services"));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Services", () => {
  it("should render services section", () => {
    const { container } = render(<Services />);

    const section = container.querySelector("section");
    expect(section).toBeInTheDocument();
    expect(section).toHaveAttribute("id", "services");
  });

  it("should say in the introduction who solves the problems", () => {
    render(<Services />);

    expect(
      screen.getByText(/how I help solve them as a fractional CTO/)
    ).toBeInTheDocument();
  });

  it("should render Services heading", () => {
    render(<Services />);

    const heading = screen.getByText("Fractional CTO Services");
    expect(heading).toBeInTheDocument();
    expect(heading.tagName).toBe("H2");
  });

  it("should render services description", () => {
    render(<Services />);

    expect(
      screen.getByText(/For the complex technical problems/i, { exact: false })
    ).toBeInTheDocument();
  });

  it("should render challenge: Engineering bottleneck", () => {
    render(<Services />);

    expect(
      screen.getByText("Engineering has become your growth bottleneck")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Your product roadmap is delayed/i, { exact: false })
    ).toBeInTheDocument();
  });

  it("should render challenge: Scaling team", () => {
    render(<Services />);

    expect(
      screen.getByText("Scaling beyond your founding technical team")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Your original developers are overwhelmed/i, {
        exact: false,
      })
    ).toBeInTheDocument();
  });

  it("should render challenge: Technical debt", () => {
    render(<Services />);

    expect(
      screen.getByText("Technical debt is slowing everything down")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Simple changes take weeks, bugs multiply/)
    ).toBeInTheDocument();
  });

  it("should render challenge: CTO-level strategy", () => {
    render(<Services />);

    expect(
      screen.getByText("Need CTO-level strategy without full-time investment")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/You need senior technical leadership/i, {
        exact: false,
      })
    ).toBeInTheDocument();
  });

  it("should render challenge: Growth phase", () => {
    render(<Services />);

    expect(
      screen.getByText("Preparing technology for your next growth phase")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Fundraising, acquisition discussions/i, {
        exact: false,
      })
    ).toBeInTheDocument();
  });

  it("should render challenge: Deployments", () => {
    render(<Services />);

    expect(
      screen.getByText("Deployments are risky and block feature delivery")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Every release requires careful coordination/i, {
        exact: false,
      })
    ).toBeInTheDocument();
  });

  it("should render Reach out button", () => {
    render(<Services />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    expect(reachOutButton).toBeInTheDocument();
  });

  it("should render About link", () => {
    render(<Services />);

    const aboutLink = screen.getByText("About");
    expect(aboutLink).toBeInTheDocument();
    expect(aboutLink.closest("a")).toHaveAttribute("href", "/about");
  });

  it("should render ContactModal component", () => {
    render(<Services />);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toBeInTheDocument();
  });

  it("should initialize ContactModal as closed", () => {
    render(<Services />);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toHaveAttribute("data-open", "false");
  });

  it("should record services 'Reach out' clicks as an analytics event", () => {
    render(<Services />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    expect(reachOutButton).toHaveAttribute("data-umami-event", "Reach out");
    expect(reachOutButton).toHaveAttribute(
      "data-umami-event-location",
      "Services"
    );
  });

  it("should open ContactModal when Reach out button is clicked", () => {
    render(<Services />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    fireEvent.click(reachOutButton);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toHaveAttribute("data-open", "true");
  });

  it("should close ContactModal when close button is clicked", () => {
    render(<Services />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    fireEvent.click(reachOutButton);

    const closeButton = screen.getByText("Close Modal");
    fireEvent.click(closeButton);

    const contactModal = screen.getByTestId("contact-modal");
    expect(contactModal).toHaveAttribute("data-open", "false");
  });

  it("should render CTA section", () => {
    render(<Services />);

    expect(
      screen.getByText("Ready to scale your engineering team?")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Let's discuss how to accelerate your growth/i, {
        exact: false,
      })
    ).toBeInTheDocument();
  });

  it("should render icons for each challenge", () => {
    const { container } = render(<Services />);

    const icons = container.querySelectorAll("svg");
    expect(icons.length).toBeGreaterThanOrEqual(6);
  });

  it("should mark all challenge icons as aria-hidden", () => {
    const { container } = render(<Services />);

    const icons = container.querySelectorAll("svg");
    icons.forEach((icon) => {
      expect(icon).toHaveAttribute("aria-hidden", "true");
    });
  });

  it("should apply correct section classes", () => {
    const { container } = render(<Services />);

    const section = container.querySelector("section");
    expect(section).toHaveClass("py-12");
    expect(section).toHaveClass("bg-accent-1/50");
    expect(section).toHaveClass("dark:bg-accent-3/5");
  });

  it("should apply correct heading classes", () => {
    const { container } = render(<Services />);

    const heading = container.querySelector("h2");
    expect(heading).toHaveClass("text-4xl");
    expect(heading).toHaveClass("md:text-5xl");
    expect(heading).toHaveClass("font-bold");
    expect(heading).toHaveClass("text-primary");
    expect(heading).toHaveClass("dark:text-primary-dark");
  });

  it("should render Reach out button with correct classes", () => {
    render(<Services />);

    const reachOutButton = screen.getByRole("button", { name: /Reach out/i });
    expect(reachOutButton).toHaveClass("bg-primary");
    expect(reachOutButton).toHaveClass("hover:bg-highlight");
    expect(reachOutButton).toHaveClass("text-accent-1");
    expect(reachOutButton).toHaveClass("font-bold");
    expect(reachOutButton).toHaveClass("rounded-full");
  });

  it("should not add an arrow to the Reach out button", () => {
    render(<Services />);

    expect(screen.getByRole("button", { name: "Reach out" })).toHaveTextContent(
      /^Reach out$/
    );
  });

  it("should render About link with correct classes", () => {
    render(<Services />);

    const aboutLink = screen.getByText("About").closest("a");
    expect(aboutLink).toHaveClass("border-2");
    expect(aboutLink).toHaveClass("border-primary");
    expect(aboutLink).toHaveClass("text-primary");
    expect(aboutLink).toHaveClass("dark:text-primary-dark");
    expect(aboutLink).toHaveClass("rounded-full");
  });

  it("should render CTA section with background", () => {
    const { container } = render(<Services />);

    const ctaSection = container.querySelector(".bg-accent-2.rounded-2xl");
    expect(ctaSection).toBeInTheDocument();
    expect(ctaSection).toHaveClass("rounded-2xl");
  });

  it("should render max-width container", () => {
    const { container } = render(<Services />);

    const maxWidthContainer = container.querySelector(".max-w-7xl");
    expect(maxWidthContainer).toBeInTheDocument();
    expect(maxWidthContainer).toHaveClass("mx-auto");
  });

  it("should give every service an icon", () => {
    const { container } = render(<Services />);

    const icons = container.querySelectorAll(".bg-accent-2 svg");
    expect(icons.length).toBe(challenges.length);
  });

  it("should render challenge titles with correct styling", () => {
    const { container } = render(<Services />);

    const challengeTitles = container.querySelectorAll("h3");
    expect(challengeTitles.length).toBeGreaterThanOrEqual(6);
  });

  it("should render CTA buttons in flex container", () => {
    const { container } = render(<Services />);

    const buttonContainer = container.querySelector(
      ".flex.flex-col.sm\\:flex-row"
    );
    expect(buttonContainer).toBeInTheDocument();
    expect(buttonContainer).toHaveClass("gap-4");
    expect(buttonContainer).toHaveClass("justify-center");
  });

  it("should say nothing about the message before a pick", () => {
    render(<Services />);

    expect(screen.queryByText("Your message will say")).not.toBeInTheDocument();
  });

  it("should list the picks in the closing box in the order of the page", () => {
    render(<Services />);

    pick(LAST_PROBLEM, FIRST_PROBLEM);

    expect(
      within(getClosingBox())
        .getAllByRole("listitem")
        .map(({ textContent }) => textContent)
    ).toEqual([FIRST_PROBLEM, LAST_PROBLEM]);
  });

  it("should take a problem out of the closing box when it is picked again", () => {
    render(<Services />);

    pick(FIRST_PROBLEM, LAST_PROBLEM, FIRST_PROBLEM);

    expect(
      within(getClosingBox())
        .getAllByRole("listitem")
        .map(({ textContent }) => textContent)
    ).toEqual([LAST_PROBLEM]);
  });

  it("should remember the picks while the visitor looks at another page", () => {
    const { unmount } = render(<Services />);
    pick(LAST_PROBLEM);
    unmount();

    render(<Services />);

    expect(screen.getByRole("button", { name: LAST_PROBLEM })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });

  it("should hand the picks to the contact dialog", () => {
    render(<Services />);

    pick(FIRST_PROBLEM, LAST_PROBLEM);

    expect(screen.getByTestId("contact-modal")).toHaveAttribute(
      "data-picks",
      `${FIRST_PROBLEM}|${LAST_PROBLEM}`
    );
  });

  it("should open the contact dialog from the bar", () => {
    render(<Services />);
    pick(FIRST_PROBLEM);

    fireEvent.click(
      screen
        .getAllByRole("button", { name: /Reach out/ })
        .find((button) => !getClosingBox().contains(button)) as HTMLElement
    );

    expect(screen.getByTestId("contact-modal")).toHaveAttribute(
      "data-open",
      "true"
    );
  });

  it("should hide the bar when the closing button is in view", () => {
    render(<Services />);
    pick(FIRST_PROBLEM);

    showClosingButton(true);

    expect(getBar()).toHaveClass("invisible");
  });

  it("should bring the bar back when the closing button leaves the view", () => {
    render(<Services />);
    pick(FIRST_PROBLEM);

    showClosingButton(true);
    showClosingButton(false);

    expect(getBar()).not.toHaveClass("invisible");
  });

  it("should watch the closing button", () => {
    render(<Services />);

    expect(
      ControllableIntersectionObserver.latest.observe
    ).toHaveBeenCalledWith(
      within(getClosingBox()).getByRole("button", { name: /Reach out/ })
    );
  });

  it("should stop watching the closing button when it leaves the page", () => {
    const { unmount } = render(<Services />);

    unmount();

    expect(
      ControllableIntersectionObserver.latest.disconnect
    ).toHaveBeenCalled();
  });
});
