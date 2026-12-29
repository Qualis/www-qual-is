"use client";

import React from "react";
import Modal from "react-modal";
import { getContactEmail } from "@/lib/contactEmail";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  picks?: readonly string[];
}

const NO_PICKS: readonly string[] = [];

export function ContactModal({
  isOpen,
  onClose,
  title = "Reach out",
  picks = NO_PICKS,
}: ContactModalProps) {
  const email = getContactEmail(picks);

  React.useEffect(() => {
    const appElement = document.querySelector("#__next");
    if (appElement) {
      Modal.setAppElement(appElement as HTMLElement);
    }
  }, []);
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      preventScroll
      onAfterOpen={() => {
        document.body.style.overflow = "hidden";
      }}
      onAfterClose={() => {
        document.body.style.overflow = "unset";
      }}
      className="modal-dialog"
      contentLabel="Contact"
      overlayClassName="fixed inset-0 bg-accent-3/50 backdrop-blur-sm flex items-center justify-center z-50"
    >
      <div className="p-6 rounded-lg bg-accent-1 dark:bg-accent-3 shadow-xl w-full">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-primary dark:text-primary-dark">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-accent-3 dark:text-accent-1 hover:text-highlight dark:hover:text-highlight-dark bg-transparent rounded-full p-1"
            aria-label="Close"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-accent-1/5 p-6 rounded-lg border border-primary">
            <div className="grid gap-4">
              <a
                href={email.href}
                data-umami-event="Email"
                className="flex items-center text-accent-3 dark:text-accent-1 hover:text-primary dark:hover:text-primary-dark px-4 py-3 rounded-md border border-primary/20 dark:border-primary-dark/40 hover:border-primary transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                Email me directly
              </a>

              <a
                href="https://www.linkedin.com/in/5v0/"
                target="_blank"
                rel="noopener noreferrer"
                data-umami-event="LinkedIn"
                data-umami-event-location="Contact modal"
                className="flex items-center text-accent-3 dark:text-accent-1 hover:text-primary dark:hover:text-primary-dark px-4 py-3 rounded-md border border-primary/20 dark:border-primary-dark/40 hover:border-primary transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
                Connect on LinkedIn
              </a>

              {picks.length > 0 && (
                <div className="border-l-2 border-primary pl-4 text-sm text-accent-3 dark:border-primary-dark dark:text-accent-1">
                  <p className="mb-2 font-semibold">
                    Your email will start like this. Change anything before you
                    send it.
                  </p>
                  <p>Subject: {email.subject}</p>
                  <p className="mt-2 whitespace-pre-line">{email.body}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-primary hover:bg-highlight dark:hover:bg-highlight-dark hover:text-accent-3 text-white font-medium py-2 px-6 rounded-lg border border-primary transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
