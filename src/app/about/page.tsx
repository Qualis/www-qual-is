"use client";

import React from "react";
import {
  FILLED_BUTTON,
  FILLED_BUTTON_ON_ORANGE,
} from "../_components/button-styles";
import { ClosingBand } from "../_components/closing-section";
import { Milestones } from "../_components/milestones";
import { ContactModal } from "../_components/modal/contact-modal";
import { Companies } from "./companies";
import { Questions } from "./questions";
import { Statement } from "./statement";

interface ReachOutButtonProps {
  readonly location: string;
  readonly look?: string;
  readonly onReachOut: () => void;
}

function ReachOutButton({
  location,
  look = FILLED_BUTTON,
  onReachOut,
}: ReachOutButtonProps) {
  return (
    <button
      onClick={onReachOut}
      data-umami-event="Reach out"
      data-umami-event-location={location}
      className={`${look} px-8 py-4 text-lg`}
    >
      Reach out
    </button>
  );
}

export default function AboutPage() {
  const [isContactModalOpen, setIsContactModalOpen] = React.useState(false);

  function openContactModal() {
    setIsContactModalOpen(true);
  }

  function closeContactModal() {
    setIsContactModalOpen(false);
  }

  return (
    <>
      <main className="[overflow-wrap:anywhere]">
        <section className="pt-8 md:pt-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Statement />
            <div className="relative mt-12 grid gap-8 border-t bg-accent-1 dark:bg-accent-3 border-primary/20 pt-10 dark:border-primary-dark/30 md:mt-16 md:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-12">
              <p className="text-balance text-2xl font-bold leading-snug text-primary dark:text-primary-dark md:text-3xl md:leading-snug">
                Technical Strategy & Team Scaling
              </p>
              <div className="max-w-[44rem] space-y-6">
                <p className="text-lg text-accent-3 dark:text-accent-1 leading-relaxed">
                  Growing companies face challenges when scaling their
                  engineering capabilities - from startups moving beyond their
                  founding team to established companies launching digital
                  initiatives. As a fractional CTO based in Australia, I provide
                  companies here and overseas with the strategic technical
                  leadership needed to navigate rapid growth successfully.
                </p>

                <p className="text-lg text-accent-3 dark:text-accent-1 leading-relaxed">
                  My expertise spans AI-driven development practices,
                  cloud-native architectures, team scaling strategies, and
                  process optimization. I focus on practical solutions that
                  align technical strategy with business objectives, delivering
                  measurable improvements in engineering performance and
                  sustainable growth.
                </p>

                <p className="text-lg text-accent-3 dark:text-accent-1 leading-relaxed">
                  Teams I have led show what that means: 10 people in-house took
                  over from 20 contractors, changes reached production in half
                  the time or less, and engagement rose from 40–50% to 78% in
                  one quarter.
                </p>
                <ReachOutButton
                  location="About introduction"
                  onReachOut={openContactModal}
                />
              </div>
            </div>
          </div>
        </section>

        <Companies />

        <Milestones />

        <section
          aria-labelledby="expertise"
          className="bg-quiet py-16 dark:bg-accent-1/10 md:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2
                id="expertise"
                className="text-4xl font-bold text-primary dark:text-primary-dark"
              >
                Technical Expertise
              </h2>
            </div>

            <div className="rounded-3xl bg-accent-1 p-8 dark:bg-accent-3">
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-primary dark:text-primary-dark mb-3">
                    Languages & Frameworks
                  </h3>
                  <ul className="space-y-1 text-accent-3 dark:text-accent-1">
                    <li>Python, TypeScript, Clojure</li>
                    <li>React, Angular, Node.js</li>
                    <li>React Native, Flutter</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-primary dark:text-primary-dark mb-3">
                    Cloud & Infrastructure
                  </h3>
                  <ul className="space-y-1 text-accent-3 dark:text-accent-1">
                    <li>AWS, GCP, Azure</li>
                    <li>Terraform, Ansible</li>
                    <li>Docker, Kubernetes</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-primary dark:text-primary-dark mb-3">
                    Architecture & Systems
                  </h3>
                  <ul className="space-y-1 text-accent-3 dark:text-accent-1">
                    <li>Microservices, APIs</li>
                    <li>Distributed Systems</li>
                    <li>Event-Driven Architecture</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-primary dark:text-primary-dark mb-3">
                    Process & Leadership
                  </h3>
                  <ul className="space-y-1 text-accent-3 dark:text-accent-1">
                    <li>Agile, Lean, DevOps</li>
                    <li>CI/CD, Monitoring</li>
                    <li>Team Scaling, Mentoring</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-4 pt-16 md:pt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-4xl font-bold text-primary dark:text-primary-dark mb-6">
                Approach & Philosophy
              </h2>
              <p className="text-xl text-accent-3 dark:text-accent-1 mb-8">
                Connecting Technical & Human Systems
              </p>

              <div className="mx-auto max-w-[40rem] space-y-6 text-left text-lg text-accent-3 dark:text-accent-1 leading-relaxed">
                <p>
                  My approach centers on connecting seemingly disconnected
                  technical challenges to reveal the underlying patterns that
                  drive engineering success. I start with systematic assessment
                  - analyzing deployment pipelines, team communication flows,
                  and system architecture to identify the bottlenecks that
                  compound into business problems.
                </p>

                <p>
                  Every engagement follows a data-driven methodology: establish
                  baseline metrics, implement targeted improvements, and measure
                  results against clear success criteria. Whether it&apos;s
                  reducing deployment risk through automated testing pipelines
                  or scaling teams through improved onboarding processes, the
                  focus is always on measurable outcomes that align with
                  business objectives.
                </p>

                <p>
                  I translate complex technical challenges into strategic
                  solutions by bridging the gap between engineering capabilities
                  and business needs. This means not just identifying
                  what&apos;s broken, but understanding why it matters to
                  growth, revenue, and competitive advantage - then building
                  sustainable practices that deliver consistent results as
                  companies scale.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-4xl font-bold text-primary dark:text-primary-dark mb-6">
                Frequently Asked Questions
              </h2>
            </div>

            <Questions />
          </div>
        </section>

        <ClosingBand
          title="Ready to transform your engineering organization?"
          text="Let's discuss how I can help you build scalable systems, implement smart technology solutions, and create high-performing engineering teams."
        >
          <ReachOutButton
            location="About"
            look={FILLED_BUTTON_ON_ORANGE}
            onReachOut={openContactModal}
          />
        </ClosingBand>
      </main>

      <ContactModal isOpen={isContactModalOpen} onClose={closeContactModal} />
    </>
  );
}
