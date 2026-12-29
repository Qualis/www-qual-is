import type { Faq } from "@/interfaces/faq";

export const faqs: readonly Faq[] = [
  {
    question: "What is a Fractional CTO?",
    answer:
      "A Fractional CTO is a part-time Chief Technology Officer who provides strategic technical leadership to growing companies without the full-time commitment and cost. I work with multiple clients to deliver the same high-level technical strategy, team leadership, and architectural guidance that a full-time CTO would provide, but on a flexible engagement model that scales with your needs.",
  },
  {
    question: "How does fractional CTO work vs full-time hiring?",
    answer:
      "Fractional CTO services offer immediate expertise without the wait for a full-time hire, which typically takes about four months. You get proven technical leadership from day one, with the flexibility to scale engagement up or down based on your company's growth stage and needs. This approach is ideal for companies that need senior technical guidance but aren't ready for a full-time executive hire.",
    link: {
      href: "/posts/fractional-or-full-time-cto",
      text: "Compare what each costs",
    },
  },
  {
    question: "What size companies benefit most from fractional CTO services?",
    answer:
      "Growing companies with 10-100 employees typically see the greatest value from fractional CTO services. This includes startups scaling beyond their founding team, established companies launching digital initiatives, and businesses experiencing technical bottlenecks that impact growth.",
  },
  {
    question: "How do you measure success in a fractional CTO engagement?",
    answer:
      "Success is measured through concrete improvements: faster deployment cycles, reduced system downtime, improved team performance metrics, and alignment between technical strategy and business objectives. I establish clear OKRs at engagement start, including things like lead time for changes, deployment frequency, mean time to recovery, change failure rate, and team satisfaction scores.",
  },
  {
    question: "What's the typical engagement timeline and process?",
    answer:
      "Engagements typically start with an assessment to understand your technical landscape, team dynamics, and growth objectives. From there, we establish ongoing strategic guidance that might include weekly leadership meetings, monthly architecture reviews, quarterly strategic planning, and as-needed project oversight.",
  },
];
