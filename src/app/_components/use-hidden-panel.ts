import { useSyncExternalStore } from "react";

const STORAGE_KEY = "blog-filters";
const HIDDEN = "hidden";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readIsHidden() {
  return localStorage.getItem(STORAGE_KEY) === HIDDEN;
}

function setIsHidden(isHidden: boolean) {
  localStorage.setItem(STORAGE_KEY, isHidden ? HIDDEN : "shown");
  listeners.forEach((notify) => notify());
}

export function useHiddenPanel() {
  const isHidden = useSyncExternalStore(subscribe, readIsHidden, () => false);
  return { isHidden, setIsHidden };
}
