"use client";

import Link from "next/link";
import React from "react";
import { challenges } from "./challenges";
import { ClosingSection } from "./closing-section";
import { ContactModal } from "./modal/contact-modal";
import { ServicePicker } from "./service-picker";

const problemsInPageOrder = challenges.flatMap(({ problems }) =>
  problems.map(({ text }) => text)
);

const WINDOW_WITHOUT_BOTTOM_EDGE = "0px 0px -72px 0px";

let savedPicks: readonly string[] = [];

export function Services() {
  const [isContactModalOpen, setIsContactModalOpen] = React.useState(false);
  const [isReachOutInView, setIsReachOutInView] = React.useState(false);
  const [picks, setPicks] = React.useState(savedPicks);

  const watchReachOut = React.useCallback((button: HTMLButtonElement) => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting }) =>
          setIsReachOutInView(isIntersecting)
        ),
      { rootMargin: WINDOW_WITHOUT_BOTTOM_EDGE }
    );
    observer.observe(button);
    return () => observer.disconnect();
  }, []);

  function togglePick(problem: string) {
    savedPicks = problemsInPageOrder.filter(
      (text) => picks.includes(text) !== (text === problem)
    );
    setPicks(savedPicks);
  }

  function openContactModal() {
    setIsContactModalOpen(true);
  }

  function closeContactModal() {
    setIsContactModalOpen(false);
  }

  return (
    <>
      <section
        id="services"
        className="meets-header pb-12 pt-20 bg-accent-1/50 outline-none dark:bg-accent-3/5"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-4xl md:text-5xl font-bold text-accent-3 dark:text-accent-1 mb-6">
              How I help as your fractional CTO
            </h2>
            <p className="text-xl text-accent-3 dark:text-accent-1 leading-relaxed">
              Slow delivery, a stretched team, risky releases: these are
              fixable, and you don&apos;t need a full-time executive to do it.
              See{" "}
              <Link
                href="/posts/fractional-or-full-time-cto"
                className="text-primary underline underline-offset-4 dark:text-primary-dark"
              >
                what a fractional CTO costs
              </Link>
              .
            </p>
          </div>

          <ServicePicker
            picks={picks}
            onToggle={togglePick}
            onReachOut={openContactModal}
            isReachOutInView={isReachOutInView}
          />
        </div>
      </section>

      <ClosingSection
        pickCount={picks.length}
        onReachOut={openContactModal}
        reachOutRef={watchReachOut}
      />

      <ContactModal
        isOpen={isContactModalOpen}
        onClose={closeContactModal}
        picks={picks}
      />
    </>
  );
}
