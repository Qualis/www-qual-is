import { describe, it, expect } from "vitest";
import {
  getMinutesLeft,
  getPostSections,
  getReadingPosition,
  getSectionStops,
} from "./readingProgress";
import markdownToHtml from "./markdownToHtml";

describe("getPostSections", () => {
  it("should start with the words before the first heading", async () => {
    const html = await markdownToHtml(
      "Four words before it.\n\n## First\n\nBody"
    );

    expect(getPostSections(html)[0]).toEqual({
      id: "post-start",
      title: "Start",
      words: 4,
    });
  });

  it("should list the second-level headings in order", async () => {
    const html = await markdownToHtml(
      "Intro\n\n## The Problem\n\nOne two\n\n## The Fix\n\nThree"
    );

    expect(getPostSections(html).slice(1)).toEqual([
      { id: "the-problem", title: "The Problem", words: 2 },
      { id: "the-fix", title: "The Fix", words: 1 },
    ]);
  });

  it("should count deeper headings as part of their section", async () => {
    const html = await markdownToHtml(
      "Intro\n\n## Section\n\nOne two\n\n### Three four\n\nFive"
    );

    expect(getPostSections(html).slice(1)).toEqual([
      { id: "section", title: "Section", words: 5 },
    ]);
  });

  it("should leave out the start when the post opens with a heading", async () => {
    const html = await markdownToHtml("## Agenda\n\nBody");

    expect(getPostSections(html).map(({ title }) => title)).toEqual(["Agenda"]);
  });

  it("should list only the start when the post has no headings", async () => {
    const html = await markdownToHtml("One two three");

    expect(getPostSections(html)).toEqual([
      { id: "post-start", title: "Start", words: 3 },
    ]);
  });

  it("should list only the start when the post is empty", () => {
    expect(getPostSections("")).toEqual([
      { id: "post-start", title: "Start", words: 0 },
    ]);
  });

  it("should show plain text for a heading with formatting", async () => {
    const html = await markdownToHtml("## **PIR** Agenda\n\nBody");

    expect(getPostSections(html)[0]?.title).toBe("PIR Agenda");
  });

  it("should show escaped characters in a heading as written", async () => {
    const html = await markdownToHtml("## Zero & <Scaffolding\n\nBody");

    expect(getPostSections(html)[0]?.title).toBe("Zero & <Scaffolding");
  });
});

describe("getPostSections for a post divided by breaks", () => {
  async function getPartTitles(...parts: string[]) {
    const html = await markdownToHtml(["Intro", ...parts].join("\n\n---\n\n"));
    return getPostSections(html)
      .slice(1)
      .map(({ title }) => title);
  }

  it("should list the part after each break", async () => {
    const html = await markdownToHtml("One two\n\n---\n\nThree\n\n---\n\nFour");

    expect(getPostSections(html)).toEqual([
      { id: "post-start", title: "Start", words: 2 },
      { id: "part-2", title: "Three", words: 1 },
      { id: "part-3", title: "Four", words: 1 },
    ]);
  });

  it("should name a part after its opening clause", async () => {
    expect(
      await getPartTitles(
        "Heidegger would recognize this immediately, though not by name"
      )
    ).toEqual(["Heidegger would recognize this immediately…"]);
  });

  it("should not end a name after fewer than three words", async () => {
    expect(
      await getPartTitles("However, nobody expected this, least of all us")
    ).toEqual(["However, nobody expected this…"]);
  });

  it("should name a part after six words when its opening clause is long", async () => {
    expect(
      await getPartTitles(
        "There's a useful way to think about tools and attention"
      )
    ).toEqual(["There's a useful way to think…"]);
  });

  it("should not end a shortened name on a short word", async () => {
    expect(
      await getPartTitles("The Greeks had a word for this kind of knowledge")
    ).toEqual(["The Greeks had a word…"]);
  });

  it("should keep every word of a name made only of short words", async () => {
    expect(await getPartTitles("It is not up to us any more")).toEqual([
      "It is not up to us…",
    ]);
  });

  it("should name a part after its smaller heading", async () => {
    expect(await getPartTitles("### Key Components\n\nBody")).toEqual([
      "Key Components",
    ]);
  });

  it("should name a part that opens with a picture after its first words", async () => {
    expect(await getPartTitles("![](/chart.png)\n\nGrowth")).toEqual([
      "Growth",
    ]);
  });

  it("should leave out a part without words", async () => {
    expect(await getPartTitles("![](/chart.png)")).toEqual([]);
  });

  it("should list only the headings when the post has both", async () => {
    const html = await markdownToHtml(
      "Intro\n\n---\n\n## Fix\n\nOne\n\n---\n\nTwo"
    );

    expect(getPostSections(html).map(({ title }) => title)).toEqual([
      "Start",
      "Fix",
    ]);
  });
});

describe("getSectionStops", () => {
  it("should stop where each heading reaches the top", () => {
    expect(getSectionStops([0, 500, 900], 2000)).toEqual([0, 500, 900]);
  });

  it("should give every heading past the end its own stop before the end", () => {
    expect(getSectionStops([0, 1100, 1300], 1000)).toEqual([0, 880, 940]);
  });
});

describe("getReadingPosition", () => {
  it("should be zero before the first stop", () => {
    expect(getReadingPosition([300, 800], 1200)).toBe(0);
  });

  it("should grow with the distance read since the last stop", () => {
    expect(getReadingPosition([-700, -100, 300], 900)).toBe(1.25);
  });

  it("should reach a section when its heading is within two pixels of the top", () => {
    expect(getReadingPosition([-400, 2, 600], 900)).toBe(1);
  });

  it("should equal the number of sections at the end of the post", () => {
    expect(getReadingPosition([-900, -400], 0)).toBe(2);
  });
});

describe("getMinutesLeft", () => {
  const sections = [
    { id: "post-start", title: "Start", words: 230 },
    { id: "middle", title: "Middle", words: 460 },
  ];

  it("should cover the whole post at the start", () => {
    expect(getMinutesLeft(sections, 0)).toBe(3);
  });

  it("should count only the unread part of the current section", () => {
    expect(getMinutesLeft(sections, 1.5)).toBe(1);
  });

  it("should round a part of a minute up", () => {
    expect(getMinutesLeft(sections, 0.75)).toBe(3);
  });

  it("should be zero at the end of the post", () => {
    expect(getMinutesLeft(sections, 2)).toBe(0);
  });
});
