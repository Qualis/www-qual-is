"use client";

import styles from "./switch.module.css";
import { memo, useEffect, useState, useSyncExternalStore } from "react";
import { readSetting, saveSetting } from "@/lib/siteStorage";

type ColorSchemePreference = "system" | "dark" | "light";

declare global {
  var updateDOM: (mode?: ColorSchemePreference) => void;
}

const STORAGE_KEY = "qualis-theme";
const modes: ColorSchemePreference[] = ["system", "dark", "light"];

export const NoFOUCScript = (storageKey: string) => {
  const [SYSTEM, DARK, LIGHT] = ["system", "dark", "light"];
  const modifyTransition = () => {
    const css = document.createElement("style");
    css.textContent = "*,*:after,*:before{transition:none !important;}";
    document.head.appendChild(css);

    return () => {
      getComputedStyle(document.body);
      setTimeout(() => document.head.removeChild(css), 1);
    };
  };

  const readSavedMode = () => {
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  };

  const media = matchMedia(`(prefers-color-scheme: ${DARK})`);
  let mode = (readSavedMode() ?? SYSTEM) as ColorSchemePreference;
  window.updateDOM = (chosenMode = mode) => {
    mode = chosenMode;
    const restoreTransitions = modifyTransition();
    const systemMode = media.matches ? DARK : LIGHT;
    const resolvedMode = mode === SYSTEM ? systemMode : mode;
    const classList = document.documentElement.classList;
    if (resolvedMode === DARK) classList.add(DARK);
    else classList.remove(DARK);
    document.documentElement.setAttribute("data-mode", mode);
    restoreTransitions();
  };
  window.updateDOM();
  media.addEventListener("change", () => window.updateDOM());
};

const neverChange = () => () => {};

const Switch = () => {
  const [mode, setMode] = useState<ColorSchemePreference>(
    () => (readSetting(STORAGE_KEY) ?? "system") as ColorSchemePreference
  );
  const isSavedModeKnown = useSyncExternalStore(
    neverChange,
    () => true,
    () => false
  );
  const modesAfterCurrent = modes.slice(modes.indexOf(mode) + 1);
  const [nextMode = "system"] = modesAfterCurrent;

  useEffect(() => {
    addEventListener("storage", (e: StorageEvent): void => {
      e.key === STORAGE_KEY && setMode(e.newValue as ColorSchemePreference);
    });
  }, []);

  useEffect(() => {
    saveSetting(STORAGE_KEY, mode);
    window.updateDOM?.(mode);
  }, [mode]);

  const handleModeSwitch = () => {
    setMode(nextMode);
  };
  return (
    <button
      suppressHydrationWarning
      className={styles.switch}
      onClick={handleModeSwitch}
      aria-label={
        isSavedModeKnown
          ? `Theme: ${mode}. Switch to ${nextMode}`
          : "Toggle theme"
      }
    />
  );
};

const Script = memo(function Script() {
  return (
    <script
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `(${NoFOUCScript.toString()})('${STORAGE_KEY}')`,
      }}
    />
  );
});

export const ThemeSwitcher = () => {
  return (
    <>
      <Script />
      <Switch />
    </>
  );
};
