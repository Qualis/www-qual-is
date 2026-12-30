import { describe, it, expect, beforeEach } from "vitest";
import { ISearchEngines } from "@/domain/gateways/ISearchEngines";
import { IWebsite } from "@/domain/gateways/IWebsite";
import { AnnounceChangedPagesUseCase } from "./AnnounceChangedPages";

const HOME = "https://site.test";
const ABOUT = "https://site.test/about";
const POST = "https://site.test/posts/new";
const MOST_PAUSES_IN_A_TEST = 5;

type Pages = Record<string, string>;

class InMemoryWebsite implements IWebsite {
  isAnswering = true;

  private pages = new Map<string, string>();

  constructor(pages: Pages) {
    this.publish(pages);
  }

  publish(pages: Pages): void {
    this.pages = new Map(Object.entries(pages));
  }

  async getPageUrls(): Promise<string[]> {
    this.refuseWhenNotAnswering();
    return [...this.pages.keys()];
  }

  async getPageWords(url: string): Promise<string | null> {
    this.refuseWhenNotAnswering();
    return this.pages.get(url) ?? null;
  }

  private refuseWhenNotAnswering(): void {
    if (!this.isAnswering) {
      throw new Error("Not answering");
    }
  }
}

class RecordingSearchEngines implements ISearchEngines {
  readonly announcements: string[][] = [];

  async announce(urls: string[]): Promise<void> {
    this.announcements.push(urls);
  }
}

describe("AnnounceChangedPagesUseCase", () => {
  let searchEngines: RecordingSearchEngines;
  let messages: string[];

  beforeEach(() => {
    searchEngines = new RecordingSearchEngines();
    messages = [];
  });

  const announce = async (
    liveSite: InMemoryWebsite,
    newVersion: InMemoryWebsite,
    duringPause: (pauses: number) => void
  ) => {
    let pauses = 0;
    await new AnnounceChangedPagesUseCase(
      liveSite,
      newVersion,
      searchEngines,
      async () => {
        pauses += 1;
        if (pauses > MOST_PAUSES_IN_A_TEST) {
          throw new Error("Paused too often");
        }
        duringPause(pauses);
      },
      (message) => messages.push(message)
    ).execute();
  };

  const deploy = (before: Pages, after: Pages) => {
    const liveSite = new InMemoryWebsite(before);
    return announce(liveSite, new InMemoryWebsite(after), () =>
      liveSite.publish(after)
    );
  };

  it("should announce only the page whose words changed", async () => {
    await deploy(
      { [HOME]: "Home", [ABOUT]: "Old" },
      { [HOME]: "Home", [ABOUT]: "New" }
    );

    expect(searchEngines.announcements).toEqual([[ABOUT]]);
  });

  it("should announce a page when it is new", async () => {
    await deploy({ [HOME]: "Home" }, { [HOME]: "Home", [POST]: "Post" });

    expect(searchEngines.announcements).toEqual([[POST]]);
  });

  it("should announce a page when it is removed", async () => {
    await deploy({ [HOME]: "Home", [POST]: "Post" }, { [HOME]: "Home" });

    expect(searchEngines.announcements).toEqual([[POST]]);
  });

  it("should announce nothing when no words changed", async () => {
    await deploy({ [HOME]: "Home" }, { [HOME]: "Home" });

    expect(searchEngines.announcements).toEqual([]);
  });

  it("should not announce a changed page before it is live", async () => {
    const liveSite = new InMemoryWebsite({ [HOME]: "Old" });
    const newVersion = new InMemoryWebsite({ [HOME]: "New" });
    const announcementsWhilePaused: number[] = [];

    await announce(liveSite, newVersion, (pauses) => {
      announcementsWhilePaused.push(searchEngines.announcements.length);
      if (pauses === 3) {
        liveSite.publish({ [HOME]: "New" });
      }
    });

    expect(announcementsWhilePaused).toEqual([0, 0, 0]);
  });

  it("should wait for every changed page when only some are live", async () => {
    const after = { [HOME]: "New", [ABOUT]: "New" };
    const liveSite = new InMemoryWebsite({ [HOME]: "Old", [ABOUT]: "Old" });
    const announcementsWhilePaused: number[] = [];

    await announce(liveSite, new InMemoryWebsite(after), (pauses) => {
      announcementsWhilePaused.push(searchEngines.announcements.length);
      liveSite.publish(pauses === 1 ? { ...after, [ABOUT]: "Old" } : after);
    });

    expect(announcementsWhilePaused).toEqual([0, 0]);
  });

  it("should wait for the new version when it is not up yet", async () => {
    const liveSite = new InMemoryWebsite({ [HOME]: "Old" });
    const newVersion = new InMemoryWebsite({ [HOME]: "New" });
    newVersion.isAnswering = false;

    await announce(liveSite, newVersion, (pauses) => {
      newVersion.isAnswering = true;
      if (pauses === 2) {
        liveSite.publish({ [HOME]: "New" });
      }
    });

    expect(searchEngines.announcements).toEqual([[HOME]]);
  });

  it("should try again when the live site stops answering for a moment", async () => {
    const liveSite = new InMemoryWebsite({ [HOME]: "Old" });
    const newVersion = new InMemoryWebsite({ [HOME]: "New" });

    await announce(liveSite, newVersion, (pauses) => {
      liveSite.isAnswering = pauses !== 1;
      liveSite.publish({ [HOME]: "New" });
    });

    expect(searchEngines.announcements).toEqual([[HOME]]);
  });

  it("should say why when it tries again", async () => {
    const liveSite = new InMemoryWebsite({ [HOME]: "Home" });
    liveSite.isAnswering = false;

    await announce(liveSite, new InMemoryWebsite({ [HOME]: "Home" }), () => {
      liveSite.isAnswering = true;
    });

    expect(messages[0]).toBe("Trying again soon. Error: Not answering");
  });

  it("should name the changed pages while it waits for them", async () => {
    await deploy({ [HOME]: "Old" }, { [HOME]: "New", [POST]: "Post" });

    expect(messages).toEqual([
      `Waiting for these pages to go live:\n${HOME}\n${POST}`,
      "Announced.",
    ]);
  });

  it("should say so when no page changed", async () => {
    await deploy({ [HOME]: "Home" }, { [HOME]: "Home" });

    expect(messages).toEqual(["No page changed."]);
  });
});
