const unsavedSettings = new Map<string, string>();

export function readSetting(key: string): string | null {
  try {
    return unsavedSettings.get(key) ?? localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function saveSetting(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
    unsavedSettings.delete(key);
  } catch {
    unsavedSettings.set(key, value);
  }
}
