export type ChallengeId =
  | "growth-bottleneck"
  | "founding-team"
  | "technical-debt"
  | "cto-strategy"
  | "growth-phase"
  | "deployments";

export interface Problem {
  readonly text: string;
  readonly phrase: string;
  readonly alsoHelps?: ChallengeId;
}

export interface Challenge {
  readonly id: ChallengeId;
  readonly iconPath: string;
  readonly title: string;
  readonly description: string;
  readonly problems: readonly Problem[];
}

export const challenges: readonly Challenge[] = [
  {
    id: "growth-bottleneck",
    iconPath: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    title: "Engineering has become your growth bottleneck",
    description:
      "Your product roadmap is delayed, features take months to ship, and technical decisions slow business growth. I help identify bottlenecks, streamline processes, and create scalable development practices that align engineering velocity with business objectives.",
    problems: [
      {
        text: "Features take months to ship",
        phrase: "features take months to ship",
        alsoHelps: "deployments",
      },
      {
        text: "Technical decisions are slowing our growth",
        phrase: "technical decisions slow business growth",
        alsoHelps: "cto-strategy",
      },
    ],
  },
  {
    id: "founding-team",
    iconPath:
      "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
    title: "Scaling beyond your founding technical team",
    description:
      "Your original developers are overwhelmed, code quality is declining, and new hires struggle to contribute effectively. I establish scalable team structures, mentoring programs, and development practices that maintain quality while growing fast.",
    problems: [
      {
        text: "Our original developers are overwhelmed",
        phrase: "Your original developers are overwhelmed",
      },
      {
        text: "New hires struggle to contribute",
        phrase: "new hires struggle to contribute effectively",
      },
    ],
  },
  {
    id: "technical-debt",
    iconPath:
      "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
    title: "Technical debt is slowing everything down",
    description:
      "Simple changes take weeks, bugs multiply faster than fixes, and your system feels increasingly fragile. I create pragmatic technical debt reduction strategies that balance immediate business needs with long-term maintainability and system health.",
    problems: [
      {
        text: "Even simple changes take weeks",
        phrase: "Simple changes take weeks",
      },
      {
        text: "Bugs multiply faster than fixes",
        phrase: "bugs multiply faster than fixes",
      },
    ],
  },
  {
    id: "cto-strategy",
    iconPath: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    title: "Need CTO-level strategy without full-time investment",
    description:
      "You need senior technical leadership to guide architecture decisions, technology choices, and team development, but can't justify a full-time executive hire. I provide strategic oversight and tactical guidance scaled to your current needs and growth stage.",
    problems: [
      {
        text: "We need senior technical leadership",
        phrase: "You need senior technical leadership",
      },
      {
        text: "We can't justify a full-time CTO",
        phrase: "can't justify a full-time executive hire",
      },
    ],
  },
  {
    id: "growth-phase",
    iconPath: "M13 10V3L4 14h7v7l9-11h-7z",
    title: "Preparing technology for your next growth phase",
    description:
      "Fundraising, acquisition discussions, or rapid scaling demand technical due diligence and architecture that can handle significant growth. I assess current systems, identify scaling risks, and implement the technical foundation needed for your next milestone.",
    problems: [
      { text: "Fundraising is coming up", phrase: "Fundraising" },
      {
        text: "We are scaling rapidly",
        phrase: "rapid scaling",
        alsoHelps: "founding-team",
      },
    ],
  },
  {
    id: "deployments",
    iconPath:
      "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
    title: "Deployments are risky and block feature delivery",
    description:
      "Every release requires careful coordination, rollbacks are painful, and the fear of deployment slows feature delivery. Manual processes and fragile infrastructure create bottlenecks that directly impact business velocity and team confidence. I implement automated CI/CD pipelines, safe deployment strategies, and monitoring that makes releases predictable, frequent, and low-risk.",
    problems: [
      {
        text: "Every release needs careful coordination",
        phrase: "Every release requires careful coordination",
      },
      {
        text: "Undoing a bad release is painful",
        phrase: "rollbacks are painful",
      },
    ],
  },
];
