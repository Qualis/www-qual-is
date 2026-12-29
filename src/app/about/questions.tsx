"use client";

import Link from "next/link";
import React from "react";
import { faqs } from "./faqs";

const HOVER_DELAY = 150;

export function Questions() {
  const [pointedAt, setPointedAt] = React.useState<readonly string[]>([]);
  const opening = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  function openSoon(question: string, pointerType: string) {
    if (pointerType === "mouse") {
      opening.current = setTimeout(
        () => setPointedAt((questions) => [...questions, question]),
        HOVER_DELAY
      );
    }
  }

  function stopOpening() {
    clearTimeout(opening.current);
  }

  function close(closed: string) {
    stopOpening();
    setPointedAt((questions) =>
      questions.filter((question) => question !== closed)
    );
  }

  React.useEffect(() => stopOpening, []);

  return (
    <div
      onPointerLeave={() => setPointedAt([])}
      className="mx-auto max-w-4xl space-y-3"
    >
      {faqs.map(({ question, answer, link }) => (
        <div
          key={question}
          data-open={pointedAt.includes(question) || undefined}
          onPointerEnter={({ pointerType }) => openSoon(question, pointerType)}
          onPointerLeave={stopOpening}
          className="group relative grid rounded-xl bg-white shadow-sm dark:bg-accent-1/5"
        >
          <input
            type="checkbox"
            aria-label={`Show the answer: ${question}`}
            onKeyDown={({ key, currentTarget }) =>
              key === "Enter" && currentTarget.click()
            }
            onChange={({ currentTarget }) =>
              currentTarget.checked || close(question)
            }
            className="peer absolute inset-0 z-[1] row-start-1 row-end-2 h-full w-full cursor-pointer opacity-0 unscripted:hidden"
          />
          <h3 className="flex items-center justify-between gap-3 rounded-xl px-6 py-4 text-xl font-semibold text-accent-3 outline-offset-2 outline-primary group-data-[open]:[&_svg]:rotate-180 peer-checked:[&_svg]:rotate-180 peer-focus-visible:outline peer-focus-visible:outline-2 dark:text-accent-1 dark:outline-primary-dark">
            {question}
            <svg
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-primary motion-safe:transition-transform dark:text-primary-dark unscripted:hidden print:hidden"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </h3>
          <div className="invisible grid grid-rows-[0fr] group-data-[open]:visible group-data-[open]:grid-rows-[1fr] peer-checked:visible peer-checked:grid-rows-[1fr] motion-safe:transition-[grid-template-rows,visibility] motion-safe:duration-200 unscripted:visible unscripted:grid-rows-[1fr] print:visible print:grid-rows-[1fr]">
            <div className="overflow-hidden">
              <div className="space-y-3 px-6 pb-6 leading-relaxed text-accent-3 dark:text-accent-1">
                <p>{answer}</p>
                {link && (
                  <p>
                    <Link
                      href={link.href}
                      className="text-primary underline underline-offset-4 dark:text-primary-dark"
                    >
                      {link.text}
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
