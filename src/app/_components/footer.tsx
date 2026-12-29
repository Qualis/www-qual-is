"use client";

import { ContactModal } from "./modal/contact-modal";
import SocialLinks from "./social-links";
import { HouseIcon } from "./house-icon";
import Link from "next/link";
import React from "react";

export default function Footer() {
  const [isContactModalOpen, setIsContactModalOpen] = React.useState(false);

  function closeContactModal() {
    setIsContactModalOpen(false);
  }
  return (
    <>
      <footer className="dark border-t border-accent-3 bg-accent-3 [print-color-adjust:exact] dark:border-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link
              href="/"
              className="flex items-center space-x-2 transition-all duration-200 group"
            >
              <HouseIcon />
              <span className="text-xl font-bold text-accent-3 dark:text-white relative">
                qual.is
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary dark:bg-primary transition-all duration-200 group-hover:w-full"></span>
              </span>
            </Link>

            <div className="absolute left-1/2 transform -translate-x-1/2">
              <Link
                href="/about"
                className="block py-2 text-primary dark:text-primary-dark hover:text-accent-3 dark:hover:text-accent-1 transition-colors text-lg font-medium"
              >
                About
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              <SocialLinks location="Footer" hasLargeTargets />
            </div>
          </div>
        </div>
      </footer>
      <ContactModal isOpen={isContactModalOpen} onClose={closeContactModal} />
    </>
  );
}
