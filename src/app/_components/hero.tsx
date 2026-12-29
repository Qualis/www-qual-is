"use client";

import React from "react";
import {
  FILLED_BUTTON_ON_DARK,
  OUTLINED_BUTTON_ON_DARK,
} from "./button-styles";
import { HowIHelpLink } from "./how-i-help-link";
import { ContactModal } from "./modal/contact-modal";
import { NightSky } from "./night-sky";

const SIDE_BY_SIDE = "grow basis-32 px-2 sm:grow-0 sm:basis-auto sm:px-8";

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
        <h1 className="mb-4 text-balance text-3xl font-bold leading-[1.2] text-accent-1 sm:mb-6 sm:text-4xl sm:leading-[1.2] md:text-5xl lg:text-pretty lg:text-[3.25rem] lg:leading-[1.15]">
          Connecting the Dots:{" "}
          <span className="text-highlight">Decoding Complexity</span> with Code,
          People & Strategy
        </h1>
        <p className="mb-5 max-w-xl text-lg text-accent-2 sm:mb-6 md:text-[1.4rem] md:leading-[1.55]">
          I&apos;m Sean Van Osselaer (SVO), a fractional CTO based in Australia.
          I help growing companies scale their engineering, deliver faster and
          build high-performing teams, without the cost of a full-time
          executive.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={openContactModal}
            data-umami-event="Reach out"
            data-umami-event-location="Hero"
            className={`${FILLED_BUTTON_ON_DARK} ${SIDE_BY_SIDE} py-4 text-lg`}
          >
            Reach out
          </button>
          <HowIHelpLink
            className={`${OUTLINED_BUTTON_ON_DARK} ${SIDE_BY_SIDE} py-4 text-lg`}
          />
        </div>
      </NightSky>

      <ContactModal isOpen={isContactModalOpen} onClose={closeContactModal} />
    </>
  );
}
