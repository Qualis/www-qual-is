import React from "react";

const START_VISIBLE_RATIO = 0.3;

export function useHoldUntilInView() {
  const [isHeld, setIsHeld] = React.useState(false);

  const releaseOnceInView: React.RefCallback<Element> = React.useCallback(
    (element: Element) => {
      const observer = new IntersectionObserver(
        (entries) => {
          const isInView = entries.some(
            ({ intersectionRatio }) => intersectionRatio >= START_VISIBLE_RATIO
          );
          setIsHeld(!isInView);
          if (isInView) {
            observer.disconnect();
          }
        },
        { threshold: START_VISIBLE_RATIO }
      );
      observer.observe(element);
      return () => observer.disconnect();
    },
    []
  );

  return { isHeld, releaseOnceInView };
}
