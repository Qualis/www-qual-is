"use client";

import Link from "next/link";
import React from "react";
import {
  FILLED_BUTTON_ON_DARK,
  OUTLINED_BUTTON_ON_DARK,
} from "./button-styles";
import { ContactModal } from "./modal/contact-modal";
import { NightSky } from "./night-sky";

export function Hero() {
  const [isContactModalOpen, setIsContactModalOpen] = React.useState(false);

  function openContactModal() {
    setIsContactModalOpen(true);
  }

  function closeContactModal() {
    setIsContactModalOpen(false);
  }

  return (
    <>
      <NightSky>
        <h1 className="mb-6 text-balance text-4xl font-bold leading-[1.2] text-accent-1 md:text-5xl lg:text-pretty lg:text-[3.25rem] lg:leading-[1.15]">
          Connecting the Dots:{" "}
          <span className="text-highlight">Decoding Complexity</span> with Code,
          People & Strategy
        </h1>
        <p className="mb-6 max-w-xl text-lg text-accent-2 md:text-[1.4rem] md:leading-[1.55]">
          I&apos;m Sean Van Osselaer, a fractional CTO. I help growing companies
          scale their engineering, deliver faster and build high-performing
          teams, without the cost of a full-time executive.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button
            onClick={openContactModal}
            data-umami-event="Reach out"
            data-umami-event-location="Hero"
            className={`${FILLED_BUTTON_ON_DARK} px-8 py-4 text-lg`}
          >
            Reach out
          </button>
          <Link
            href="/#services"
            className={`${OUTLINED_BUTTON_ON_DARK} px-8 py-4 text-lg`}
          >
            Services on offer
          </Link>
        </div>
      </NightSky>

      <ContactModal isOpen={isContactModalOpen} onClose={closeContactModal} />
    </>
  );
}
