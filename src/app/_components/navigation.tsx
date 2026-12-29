"use client";

import { ThemeSwitcher } from "./theme-switcher";
import SocialLinks from "./social-links";
import Link from "next/link";
import { HowIHelpLink } from "./how-i-help-link";
import { HouseIcon } from "./house-icon";
import { useEffect, useRef, useState } from "react";

const MENU_ID = "site-menu";

export function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }
    function closeOnEscape({ key }: KeyboardEvent) {
      if (key === "Escape") {
        setIsMenuOpen(false);
        menuButton.current?.focus({ preventScroll: true });
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isMenuOpen]);

  return (
    <nav className="sticky top-0 z-50 bg-accent-1/95 dark:bg-accent-3/95 backdrop-blur-sm border-b border-primary/10 [view-transition-name:site-header]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-[calc(var(--header-height)-1px)]">
          <Link
            href="/"
            className="flex items-center space-x-2 text-primary dark:text-primary-dark transition-all duration-200 group"
          >
            <HouseIcon />
            <span className="text-xl font-bold text-accent-3 dark:text-white relative">
              qual.is
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary dark:bg-primary transition-all duration-200 group-hover:w-full"></span>
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <HowIHelpLink className="text-primary dark:text-primary-dark hover:text-accent-3 dark:hover:text-accent-1 transition-colors" />
            <Link
              href="/about"
              className="text-primary dark:text-primary-dark hover:text-accent-3 dark:hover:text-accent-1 transition-colors"
            >
              About
            </Link>
            <Link
              href="/blog"
              className="text-primary dark:text-primary-dark hover:text-accent-3 dark:hover:text-accent-1 transition-colors"
            >
              Blog
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:block text-primary dark:text-primary-dark">
              <SocialLinks location="Navigation" />
            </div>
            <ThemeSwitcher />

            <button
              ref={menuButton}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-primary dark:text-primary-dark hover:text-accent-3 dark:hover:text-accent-1"
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
              aria-controls={MENU_ID}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {isMenuOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div
            id={MENU_ID}
            className="md:hidden py-4 border-t border-primary/10"
          >
            <div className="flex flex-col space-y-2">
              <HowIHelpLink
                className="block w-full text-center py-3 px-4 text-primary dark:text-primary-dark hover:text-accent-3 dark:hover:text-accent-1 hover:bg-primary/5 rounded-lg transition-all"
                onClick={() => setIsMenuOpen(false)}
              />
              <Link
                href="/about"
                className="block w-full text-center py-3 px-4 text-primary dark:text-primary-dark hover:text-accent-3 dark:hover:text-accent-1 hover:bg-primary/5 rounded-lg transition-all"
                onClick={() => setIsMenuOpen(false)}
              >
                About
              </Link>
              <Link
                href="/blog"
                className="block w-full text-center py-3 px-4 text-primary dark:text-primary-dark hover:text-accent-3 dark:hover:text-accent-1 hover:bg-primary/5 rounded-lg transition-all"
                onClick={() => setIsMenuOpen(false)}
              >
                Blog
              </Link>
              <div className="pt-4 mt-2 border-t border-primary/10 flex justify-center text-primary dark:text-primary-dark">
                <SocialLinks location="Navigation" />
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
