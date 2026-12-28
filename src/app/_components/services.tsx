"use client";

import Link from "next/link";
import React from "react";
import { challenges } from "./challenges";
import { ContactModal } from "./modal/contact-modal";
import { ServicePicker } from "./service-picker";

const problemsInPageOrder = challenges.flatMap(({ problems }) =>
  problems.map(({ text }) => text)
);

let savedPicks: readonly string[] = [];

export function Services() {
  const [isContactModalOpen, setIsContactModalOpen] = React.useState(false);
  const [isReachOutInView, setIsReachOutInView] = React.useState(false);
  const [picks, setPicks] = React.useState(savedPicks);

  const watchReachOut = React.useCallback((button: HTMLButtonElement) => {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach(({ isIntersecting }) =>
        setIsReachOutInView(isIntersecting)
      )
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
        className="py-12 bg-accent-1/50 dark:bg-accent-3/5"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-4xl md:text-5xl font-bold text-primary dark:text-primary-dark mb-6">
              Fractional CTO Services
            </h2>
            <p className="text-xl text-accent-3 dark:text-accent-1 leading-relaxed">
              For the complex technical problems growing companies face when
              scaling their engineering capabilities. Here's how I help solve
              them as a fractional CTO, through strategic leadership and proven
              solutions.
            </p>
          </div>

          <ServicePicker
            picks={picks}
            onToggle={togglePick}
            onReachOut={openContactModal}
            isReachOutInView={isReachOutInView}
          />

          <div className="text-center bg-primary/5 dark:bg-accent-1/5 rounded-2xl p-8 lg:p-12">
            <h3 className="text-2xl md:text-3xl font-bold text-primary dark:text-primary-dark mb-4">
              Ready to scale your engineering team?
            </h3>
            <p className="text-lg text-accent-3 dark:text-accent-1 mb-8 max-w-2xl mx-auto">
              Let's discuss how to accelerate your growth and help you build the
              high-performing engineering organization you need.
            </p>
            {picks.length > 0 && (
              <div className="mx-auto mb-8 w-fit text-left text-accent-3 dark:text-accent-1">
                <p className="mb-3 font-semibold">Your message will say</p>
                <ul>
                  {picks.map((problem) => (
                    <li
                      key={problem}
                      className="group relative flex gap-3 pb-2 last:pb-0"
                    >
                      <span className="absolute bottom-[-0.75rem] left-[0.3125rem] top-3 w-0.5 bg-primary group-last:hidden dark:bg-primary-dark" />
                      <span className="relative mt-1.5 h-3 w-3 shrink-0 rounded-full bg-primary dark:bg-primary-dark" />
                      {problem}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                ref={watchReachOut}
                onClick={openContactModal}
                data-umami-event="Reach out"
                data-umami-event-location="Services"
                className="bg-primary hover:bg-highlight dark:hover:bg-highlight-dark hover:text-accent-3 border-2 border-primary text-white font-bold py-4 px-8 text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 text-center"
              >
                Reach out →
              </button>
              <Link
                href="/about"
                className="border-2 border-primary text-primary dark:text-primary-dark hover:bg-primary hover:text-white font-bold py-4 px-8 text-lg rounded-full transition-all duration-300 text-center"
              >
                About
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ContactModal
        isOpen={isContactModalOpen}
        onClose={closeContactModal}
        picks={picks}
      />
    </>
  );
}
