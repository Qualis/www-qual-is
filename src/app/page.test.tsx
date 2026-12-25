import { describe, it, expect } from "vitest";
import { metadata } from "./page";

describe("Home page metadata", () => {
  it("should name the homepage as its canonical URL", () => {
    expect(metadata.alternates?.canonical).toBe("https://www.qual.is");
  });
});
