import { describe, it, expect } from "vitest";
import { splitAtPhrases } from "./phrases";

describe("splitAtPhrases", () => {
  it("should keep the text whole when there are no phrases", () => {
    expect(splitAtPhrases("Bugs multiply.", [])).toEqual(["Bugs multiply."]);
  });

  it("should separate a phrase from the text around it", () => {
    expect(splitAtPhrases("Here bugs multiply.", ["bugs"])).toEqual([
      "Here ",
      "bugs",
      " multiply.",
    ]);
  });

  it("should leave no empty part when a phrase starts the text", () => {
    expect(splitAtPhrases("Bugs multiply.", ["Bugs"])).toEqual([
      "Bugs",
      " multiply.",
    ]);
  });

  it("should separate several phrases whatever their order", () => {
    expect(splitAtPhrases("one two three", ["three", "one"])).toEqual([
      "one",
      " two ",
      "three",
    ]);
  });

  it("should keep the text whole when it does not contain the phrase", () => {
    expect(splitAtPhrases("Bugs multiply.", ["debt"])).toEqual([
      "Bugs multiply.",
    ]);
  });
});
