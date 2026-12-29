import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readSetting, saveSetting } from "./siteStorage";

function blockStorage() {
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new DOMException("The operation is insecure.", "SecurityError");
  });
}

function switchStorageOff() {
  vi.spyOn(window, "localStorage", "get").mockReturnValue(
    null as unknown as Storage
  );
}

function fillStorage() {
  const { localStorage: storage } = window;
  vi.spyOn(window, "localStorage", "get").mockReturnValue({
    getItem: (key: string) => storage.getItem(key),
    setItem: () => {
      throw new DOMException("The quota is exceeded.", "QuotaExceededError");
    },
  } as unknown as Storage);
}

function makeStorageWorkAgain() {
  vi.restoreAllMocks();
}

describe("siteStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    makeStorageWorkAgain();
    saveSetting("colour", "none");
  });

  it("should read a setting that was saved", () => {
    saveSetting("colour", "blue");

    expect(readSetting("colour")).toBe("blue");
  });

  it("should keep a setting for the next visit", () => {
    saveSetting("colour", "blue");

    expect(localStorage.getItem("colour")).toBe("blue");
  });

  it("should find nothing when a setting was never saved", () => {
    expect(readSetting("shape")).toBeNull();
  });

  it("should find nothing when the visitor blocks site storage", () => {
    blockStorage();

    expect(readSetting("shape")).toBeNull();
  });

  it("should find nothing when the browser has site storage switched off", () => {
    switchStorageOff();

    expect(readSetting("shape")).toBeNull();
  });

  it("should remember a setting during the visit when the visitor blocks site storage", () => {
    blockStorage();

    saveSetting("colour", "blue");

    expect(readSetting("colour")).toBe("blue");
  });

  it("should remember a setting during the visit when the browser has site storage switched off", () => {
    switchStorageOff();

    saveSetting("colour", "blue");

    expect(readSetting("colour")).toBe("blue");
  });

  it("should read the latest setting when site storage is full", () => {
    saveSetting("colour", "blue");
    fillStorage();

    saveSetting("colour", "red");

    expect(readSetting("colour")).toBe("red");
  });

  it("should read what another tab saved once site storage works again", () => {
    blockStorage();
    saveSetting("colour", "blue");
    makeStorageWorkAgain();
    saveSetting("colour", "red");

    localStorage.setItem("colour", "green");

    expect(readSetting("colour")).toBe("green");
  });
});
