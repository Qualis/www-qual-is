import { describe, it, expect } from "vitest";
import { challenges } from "./challenges";

const problems = challenges.flatMap((challenge) =>
  challenge.problems.map((problem) => ({ ...problem, challenge }))
);

describe("challenges", () => {
  it.each(problems)(
    "should find the words behind '$text' in its card",
    ({ phrase, challenge }) => {
      expect(challenge.description).toContain(phrase);
    }
  );

  it("should give every service two problems to pick", () => {
    expect(challenges.map((challenge) => challenge.problems.length)).toEqual(
      challenges.map(() => 2)
    );
  });

  it("should word every problem differently", () => {
    expect(new Set(problems.map(({ text }) => text)).size).toBe(
      problems.length
    );
  });

  it("should tell every service apart", () => {
    expect(new Set(challenges.map(({ id }) => id)).size).toBe(
      challenges.length
    );
  });

  it("should only add a second service that differs from the main one", () => {
    expect(
      problems.filter(({ alsoHelps, challenge }) => alsoHelps === challenge.id)
    ).toEqual([]);
  });
});
