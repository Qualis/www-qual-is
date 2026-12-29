export type ChallengeId =
  | "growth-bottleneck"
  | "founding-team"
  | "technical-debt"
  | "cto-strategy"
  | "growth-phase"
  | "deployments";

export interface Problem {
  readonly text: string;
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
    title: "Faster, more predictable delivery",
    description:
      "I find what's holding up your roadmap, fix it with your team, and put simple habits in place so features ship faster and when you expect them.",
    problems: [
      {
        text: "Features take months to ship",
        alsoHelps: "deployments",
      },
      {
        text: "Technical decisions are slowing our growth",
        alsoHelps: "cto-strategy",
      },
    ],
  },
  {
    id: "founding-team",
    iconPath:
      "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
    title: "Growing beyond your founding team",
    description:
      "I set up the team structure, mentoring and ways of working that help new people contribute sooner and keep quality up as you grow.",
    problems: [
      {
        text: "Our original developers are overwhelmed",
      },
      {
        text: "New hires struggle to contribute",
      },
    ],
  },
  {
    id: "technical-debt",
    iconPath:
      "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16",
    title: "Technical debt under control",
    description:
      "I work out which debt is costing you most, then pay it down step by step without stopping the work your business needs now.",
    problems: [
      {
        text: "Even simple changes take weeks",
      },
      {
        text: "Bugs multiply faster than fixes",
      },
    ],
  },
  {
    id: "cto-strategy",
    iconPath: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    title: "Senior technical leadership, part-time",
    description:
      "I guide your architecture, technology choices and team, from one to three days a week.",
    problems: [
      {
        text: "We need senior technical leadership",
      },
      {
        text: "We can't justify a full-time CTO",
      },
    ],
  },
  {
    id: "growth-phase",
    iconPath: "M13 10V3L4 14h7v7l9-11h-7z",
    title: "Ready for funding or rapid growth",
    description:
      "I assess your systems, show you the risks that investors, a buyer or fast growth would expose, and fix the ones that matter most.",
    problems: [
      { text: "Fundraising is coming up" },
      {
        text: "We are scaling rapidly",
        alsoHelps: "founding-team",
      },
    ],
  },
  {
    id: "deployments",
    iconPath:
      "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
    title: "Safe, routine releases",
    description:
      "I automate how you test and release, add monitoring, and make changes easy to undo, so releases become frequent and low-risk.",
    problems: [
      {
        text: "Every release needs careful coordination",
      },
      {
        text: "Undoing a bad release is painful",
      },
    ],
  },
];
