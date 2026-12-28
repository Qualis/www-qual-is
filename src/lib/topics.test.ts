import { describe, it, expect } from "vitest";
import { findTopic, TOPICS } from "./topics";

const TITLE_SUFFIX = " | qual.is";

describe("findTopic", () => {
  it("should return the topic when its slug is known", () => {
    expect(findTopic("manage")?.heading).toBe("Engineering Management");
  });

  it("should return null when the slug is unknown", () => {
    expect(findTopic("uncategorized")).toBeNull();
  });
});

describe("TOPICS", () => {
  it.each(TOPICS)(
    "should keep the $slug title short enough for search results",
    ({ title }) => {
      expect(`${title}${TITLE_SUFFIX}`.length).toBeLessThanOrEqual(60);
    }
  );

  it.each(TOPICS)(
    "should keep the $slug description short enough for search results",
    ({ description }) => {
      expect(description.length).toBeLessThanOrEqual(155);
    }
  );
});
