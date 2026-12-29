import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, fireEvent } from "@testing-library/react";
import { TopicFilter } from "./topic-filter";
import { PostSummary } from "@/interfaces/post";

vi.mock("./hero-post", () => ({
  HeroPost: ({ post }: { post: PostSummary }) => (
    <div data-testid="hero-post">
      <h1>{post.title}</h1>
      <span>{post.topic}</span>
    </div>
  ),
}));

vi.mock("./more-posts", () => ({
  MorePosts: ({ posts }: { posts: PostSummary[] }) => (
    <div data-testid="more-posts">
      {posts.map((post) => (
        <div key={post.slug}>{post.title}</div>
      ))}
    </div>
  ),
}));

describe("TopicFilter", () => {
  const mockPosts: PostSummary[] = [
    {
      slug: "post-1",
      title: "Engineer Post",
      date: "2024-01-01",
      excerpt: "Excerpt 1",
      minutes: 3,
      cover: { dots: [], backgroundDots: [] },
      topic: "engineer",
    },
    {
      slug: "post-2",
      title: "Lead Post",
      date: "2024-01-02",
      excerpt: "Excerpt 2",
      minutes: 3,
      cover: { dots: [], backgroundDots: [] },
      topic: "lead",
    },
    {
      slug: "post-3",
      title: "Manage Post",
      date: "2024-01-03",
      excerpt: "Excerpt 3",
      minutes: 3,
      cover: { dots: [], backgroundDots: [] },
      topic: "manage",
    },
    {
      slug: "post-4",
      title: "Another Engineer Post",
      date: "2024-01-04",
      excerpt: "Excerpt 4",
      minutes: 3,
      cover: { dots: [], backgroundDots: [] },
      topic: "engineer",
    },
  ];

  const mockTopics = ["engineer", "lead", "manage"];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render with all topics initially selected", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);
    expect(screen.getByText("Topic Filters")).toBeInTheDocument();

    const engineerButton = screen.getByRole("button", { name: /engineer/i });
    const leadButton = screen.getByRole("button", { name: /lead/i });
    const manageButton = screen.getByRole("button", { name: /manage/i });

    expect(engineerButton).toHaveClass("bg-primary");
    expect(leadButton).toHaveClass("bg-primary");
    expect(manageButton).toHaveClass("bg-primary");
  });

  it("should render hero post and more posts", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);
    expect(screen.getByTestId("hero-post")).toBeInTheDocument();
    expect(screen.getByTestId("more-posts")).toBeInTheDocument();
  });

  it("should filter posts when topic is deselected", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const leadButton = screen.getByRole("button", { name: /lead/i });
    fireEvent.click(leadButton);

    expect(leadButton).not.toHaveClass("bg-primary");
    expect(screen.queryByText("Lead Post")).not.toBeInTheDocument();
  });

  it("should replace the first post rather than update it when its topic is deselected", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);
    const firstPostBeforeFiltering = screen.getByTestId("hero-post");

    fireEvent.click(screen.getByRole("button", { name: /engineer/i }));

    expect(firstPostBeforeFiltering).not.toBeInTheDocument();
  });

  it("should filter posts when topic is selected after deselection", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const leadButton = screen.getByRole("button", { name: /lead/i });
    fireEvent.click(leadButton);
    expect(leadButton).not.toHaveClass("bg-primary");

    fireEvent.click(leadButton);
    expect(leadButton).toHaveClass("bg-primary");
  });

  it("should reset to all topics when last selected topic is deselected", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const engineerButton = screen.getByRole("button", { name: /engineer/i });
    const leadButton = screen.getByRole("button", { name: /lead/i });
    const manageButton = screen.getByRole("button", { name: /manage/i });

    fireEvent.click(leadButton);
    fireEvent.click(manageButton);

    expect(engineerButton).toHaveClass("bg-primary");
    expect(leadButton).not.toHaveClass("bg-primary");
    expect(manageButton).not.toHaveClass("bg-primary");

    fireEvent.click(engineerButton);

    expect(engineerButton).toHaveClass("bg-primary");
    expect(leadButton).toHaveClass("bg-primary");
    expect(manageButton).toHaveClass("bg-primary");
  });

  it("should show all posts when all topics are selected", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const engineerButton = screen.getByRole("button", { name: /engineer/i });
    fireEvent.click(engineerButton);
    fireEvent.click(engineerButton);

    expect(screen.getByText("Engineer Post")).toBeInTheDocument();
  });

  it("should display correct icons for selected/unselected topics", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const engineerButton = screen.getByRole("button", { name: /engineer/i });
    const selectedIcon = engineerButton.querySelector("svg");
    expect(selectedIcon).toBeInTheDocument();
    expect(
      selectedIcon?.querySelector('path[d*="M5 13l4 4L19 7"]')
    ).toBeInTheDocument();

    fireEvent.click(engineerButton);
    const unselectedIcon = engineerButton.querySelector("svg");
    expect(unselectedIcon).toBeInTheDocument();
    expect(
      unselectedIcon?.querySelector('path[d*="M6 18L18 6M6 6l12 12"]')
    ).toBeInTheDocument();
  });

  it("should render topic buttons with capitalize class", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const engineerButton = screen.getByRole("button", { name: /engineer/i });
    expect(engineerButton).toHaveClass("capitalize");
  });

  it("should show no posts message when no posts match filter", () => {
    const postsWithDifferentTopic: PostSummary[] = [
      {
        slug: "post-1",
        title: "Think Post",
        date: "2024-01-01",
        excerpt: "Excerpt 1",
        minutes: 3,
        cover: { dots: [], backgroundDots: [] },
        topic: "think",
      },
    ];

    render(
      <TopicFilter
        topics={["manage", "lead"]}
        allPosts={postsWithDifferentTopic}
      />
    );

    const leadButton = screen.getByRole("button", {
      name: /lead/i,
    });
    fireEvent.click(leadButton);

    expect(
      screen.getByText("No posts found for the selected topics.")
    ).toBeInTheDocument();
  });

  it("should render hero post with correct props", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const heroPost = screen.getByTestId("hero-post");
    expect(heroPost).toBeInTheDocument();
    expect(screen.getByText("Engineer Post")).toBeInTheDocument();
    expect(screen.getAllByText("engineer").length).toBeGreaterThan(0);
  });

  it("should render more posts with correct number of posts", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const morePosts = screen.getByTestId("more-posts");
    expect(morePosts).toBeInTheDocument();
    expect(screen.getByText("Lead Post")).toBeInTheDocument();
    expect(screen.getByText("Manage Post")).toBeInTheDocument();
    expect(screen.getByText("Another Engineer Post")).toBeInTheDocument();
  });

  it("should not render hero post when no posts available", () => {
    render(<TopicFilter topics={mockTopics} allPosts={[]} />);
    expect(screen.queryByTestId("hero-post")).not.toBeInTheDocument();
  });

  it("should handle multiple topic selections", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const engineerButton = screen.getByRole("button", { name: /engineer/i });
    const manageButton = screen.getByRole("button", { name: /manage/i });

    fireEvent.click(manageButton);

    expect(engineerButton).toHaveClass("bg-primary");
    expect(manageButton).not.toHaveClass("bg-primary");

    expect(screen.getByText("Engineer Post")).toBeInTheDocument();
    expect(screen.queryByText("Manage Post")).not.toBeInTheDocument();
  });

  it("should apply disabled class to unselected topics", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const leadButton = screen.getByRole("button", { name: /lead/i });
    fireEvent.click(leadButton);

    const buttonClasses = leadButton.className;
    expect(buttonClasses).toContain("border-primary/40");
    expect(buttonClasses).toContain("text-accent-3");
  });

  it("should render container with correct ref", () => {
    const { container } = render(
      <TopicFilter topics={mockTopics} allPosts={mockPosts} />
    );

    const topicContainer = container.querySelector(
      ".flex.flex-wrap.justify-center"
    );
    expect(topicContainer).toBeInTheDocument();
  });

  it("should render heading with correct classes", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const heading = screen.getByText("Topic Filters");
    expect(heading).toHaveClass("text-primary");
    expect(heading).toHaveClass("dark:text-primary-dark");
    expect(heading).toHaveClass("font-bold");
  });

  it("should have transition-colors class on buttons", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const engineerButton = screen.getByRole("button", { name: /engineer/i });
    expect(engineerButton).toHaveClass("transition-colors");
    expect(engineerButton).toHaveClass("duration-200");
  });

  it("should equalize button widths based on widest button", () => {
    const originalGetBoundingClientRect =
      HTMLElement.prototype.getBoundingClientRect;

    HTMLElement.prototype.getBoundingClientRect = vi.fn(function (
      this: HTMLElement
    ) {
      const content = this.textContent || "";
      if (content.includes("engineer")) {
        return {
          width: 100,
          height: 30,
          top: 0,
          left: 0,
          bottom: 30,
          right: 100,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      if (content.includes("lead")) {
        return {
          width: 150,
          height: 30,
          top: 0,
          left: 0,
          bottom: 30,
          right: 150,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      if (content.includes("manage")) {
        return {
          width: 120,
          height: 30,
          top: 0,
          left: 0,
          bottom: 30,
          right: 120,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        width: 0,
        height: 0,
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect;
    });

    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    const buttons = screen.getAllByRole("button");
    const topicButtons = buttons.filter((b) =>
      b.textContent?.match(/engineer|lead|manage/)
    );

    topicButtons.forEach((button) => {
      expect(button.style.width).toBe("150px");
    });

    HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
  });

  it("should tell screen readers which topics are on", () => {
    render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

    fireEvent.click(screen.getByRole("button", { name: /lead/i }));

    expect(
      screen
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-pressed"))
    ).toEqual(["true", "false", "true"]);
  });

  describe("when the browser can animate the change", () => {
    const startViewTransition = vi.fn();

    function preferReducedMotion(isPreferred: boolean) {
      vi.spyOn(window, "matchMedia").mockImplementation(
        (query) =>
          ({
            matches: isPreferred && query.includes("reduce"),
          }) as MediaQueryList
      );
    }

    beforeEach(() => {
      startViewTransition.mockReturnValue({ ready: Promise.resolve() });
      Object.assign(document, { startViewTransition });
      preferReducedMotion(false);
    });

    afterEach(() => {
      vi.restoreAllMocks();
      Reflect.deleteProperty(document, "startViewTransition");
    });

    function clickTopic(name: RegExp) {
      fireEvent.click(screen.getByRole("button", { name }));
    }

    function finishTransitions() {
      act(() => startViewTransition.mock.calls.forEach(([update]) => update()));
    }

    it("should have changed the posts by the time the animation starts", () => {
      render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

      clickTopic(/lead/i);

      act(() => {
        startViewTransition.mock.calls.forEach(([update]) => update());
        expect(screen.queryByText("Lead Post")).not.toBeInTheDocument();
      });
    });

    it("should leave the posts in place until the browser is ready to animate", () => {
      render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

      clickTopic(/lead/i);

      expect(screen.getByText("Lead Post")).toBeInTheDocument();
    });

    it("should turn the topic off before the posts start to move", () => {
      render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

      clickTopic(/lead/i);

      const leadButton = screen.getByRole("button", { name: /lead/i });
      expect(leadButton).toHaveAttribute("aria-pressed", "false");
      expect(leadButton).not.toHaveClass("bg-primary");
    });

    it("should not report an error when another click interrupts the animation", async () => {
      const ready = Promise.reject(new Error("Skipped"));
      const handleRejection = vi.spyOn(ready, "catch");
      startViewTransition.mockReturnValue({ ready });
      render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

      clickTopic(/lead/i);

      expect(handleRejection).toHaveBeenCalled();
      await expect(
        handleRejection.mock.results[0]?.value
      ).resolves.toBeUndefined();
    });

    it("should keep both changes when two topics are clicked in quick succession", () => {
      render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

      clickTopic(/lead/i);
      clickTopic(/manage/i);
      finishTransitions();

      expect(screen.queryByText("Lead Post")).not.toBeInTheDocument();
      expect(screen.queryByText("Manage Post")).not.toBeInTheDocument();
    });

    it("should change the posts at once when the visitor prefers reduced motion", () => {
      preferReducedMotion(true);
      render(<TopicFilter topics={mockTopics} allPosts={mockPosts} />);

      clickTopic(/lead/i);

      expect(startViewTransition).not.toHaveBeenCalled();
      expect(screen.queryByText("Lead Post")).not.toBeInTheDocument();
    });
  });
});
