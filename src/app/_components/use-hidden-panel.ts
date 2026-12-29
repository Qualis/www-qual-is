import { useSyncExternalStore } from "react";
import { readSetting, saveSetting } from "@/lib/siteStorage";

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
  return readSetting(STORAGE_KEY) === HIDDEN;
}

function setIsHidden(isHidden: boolean) {
  saveSetting(STORAGE_KEY, isHidden ? HIDDEN : "shown");
  listeners.forEach((notify) => notify());
}

export function useHiddenPanel() {
  const isHidden = useSyncExternalStore(subscribe, readIsHidden, () => false);
  return { isHidden, setIsHidden };
}
