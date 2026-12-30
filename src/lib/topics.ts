interface Topic {
  readonly slug: string;
  readonly heading: string;
  readonly title: string;
  readonly summary: string;
  readonly description: string;
}

export const TOPICS: readonly Topic[] = [
  {
    slug: "engineer",
    heading: "Software Engineering",
    title: "Software Engineering: Architecture, AI and Tools",
    summary: "Architecture, AI and tools",
    description:
      "Posts on software architecture, AI-accelerated development, supply chain security, API design and repeatable machine setups, many with code to fork.",
  },
  {
    slug: "lead",
    heading: "Engineering Leadership",
    title: "Engineering Leadership: Influence and Decisions",
    summary: "Influence and decisions",
    description:
      "Posts on leading without relying on authority: earning influence when AI writes the code, settling disagreements and handling surprise requests.",
  },
  {
    slug: "manage",
    heading: "Engineering Management",
    title: "Engineering Management: Guides and Templates",
    summary: "Guides and templates",
    description:
      "Practical guides for engineering managers: 1:1s, post-incident reviews, decision records, OKRs for your first 90 days, and how AI is reshaping teams.",
  },
  {
    slug: "think",
    heading: "Essays on AI, Truth and Work",
    title: "Essays on AI, Truth and Work",
    summary: "Essays on AI, truth and work",
    description:
      "Longer reflections on what AI understands, how science and religion build truth, how software work is changing, and what leadership means.",
  },
];

export function findTopic(slug: string): Topic | null {
  return TOPICS.find((topic) => topic.slug === slug) ?? null;
}
