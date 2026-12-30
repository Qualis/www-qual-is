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
    ) => void,
    readonly options: IntersectionObserverInit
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
    .closest("section") as HTMLElement;
}

function getBar() {
  return screen
    .getAllByText(/in your message$/)
    .find((text) => !getClosingBox().contains(text))?.parentElement;
}

function showClosingButton(isIntersecting: boolean) {
  act(() =>
    ControllableIntersectionObserver.latest.notify([{ isIntersecting }])
  );
}

beforeEach(async () => {
  vi.stubGlobal("IntersectionObserver", ControllableIntersectionObserver);
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  Element.prototype.scrollIntoView = vi.fn();
  vi.resetModules();
  ({ Services } = await import("./services"));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Services", () => {
  it("should link the introduction to the post on costs", () => {
    render(<Services />);

    expect(
      screen.getByRole("link", { name: "what a fractional CTO costs" })
    ).toHaveAttribute("href", "/posts/fractional-or-full-time-cto");
  });

  it("should render services section", () => {
    const { container } = render(<Services />);

    const section = container.querySelector("section");
    expect(section).toBeInTheDocument();
    expect(section).toHaveAttribute("id", "services");
  });

  it("should say in the introduction who solves the problems", () => {
    render(<Services />);

    expect(
      screen.getByText(/you don't need a full-time executive to do it/)
    ).toBeInTheDocument();
  });

  it("should render Services heading", () => {
    render(<Services />);

    const heading = screen.getByText("How I help as your fractional CTO");
    expect(heading).toBeInTheDocument();
    expect(heading.tagName).toBe("H2");
  });

  it("should render services description", () => {
    render(<Services />);

    expect(
      screen.getByText(/Slow delivery, a stretched team, risky releases/i, {
        exact: false,
      })
    ).toBeInTheDocument();
  });

  it.each(challenges)(
    "should say how '$title' helps",
    ({ title, description }) => {
      render(<Services />);

      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
      expect(screen.getByText(description)).toBeInTheDocument();
    }
  );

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
    expect(section).toHaveClass("pt-20");
    expect(section).toHaveClass("bg-accent-1/50");
    expect(section).toHaveClass("dark:bg-accent-3/5");
  });

  it("should apply correct heading classes", () => {
    const { container } = render(<Services />);

    const heading = container.querySelector("h2");
    expect(heading).toHaveClass("text-4xl");
    expect(heading).toHaveClass("md:text-5xl");
    expect(heading).toHaveClass("font-bold");
    expect(heading).toHaveClass("text-accent-3");
    expect(heading).toHaveClass("dark:text-accent-1");
  });

  it("should not add an arrow to the Reach out button", () => {
    render(<Services />);

    expect(screen.getByRole("button", { name: "Reach out" })).toHaveTextContent(
      /^Reach out$/
    );
  });

  it("should render max-width container", () => {
    const { container } = render(<Services />);

    const maxWidthContainer = container.querySelector(".max-w-7xl");
    expect(maxWidthContainer).toBeInTheDocument();
    expect(maxWidthContainer).toHaveClass("mx-auto");
  });

  it("should give every service an icon", () => {
    const { container } = render(<Services />);

    const icons = container.querySelectorAll("li span svg");
    expect(icons.length).toBe(challenges.length);
  });

  it("should render challenge titles with correct styling", () => {
    const { container } = render(<Services />);

    const challengeTitles = container.querySelectorAll("h3");
    expect(challengeTitles.length).toBeGreaterThanOrEqual(6);
  });

  it("should count the picks in the closing section", () => {
    render(<Services />);

    pick(FIRST_PROBLEM, LAST_PROBLEM);

    expect(
      within(getClosingBox()).getByText("2 picks in your message")
    ).toBeInTheDocument();
  });

  it("should leave the closing section out of the services section", () => {
    const { container } = render(<Services />);

    expect(container.querySelector("#services")).not.toContainElement(
      getClosingBox()
    );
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

  it("should keep the bar while the closing button only peeks into the window", () => {
    render(<Services />);

    expect(ControllableIntersectionObserver.latest.options.rootMargin).toBe(
      "0px 0px -72px 0px"
    );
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
