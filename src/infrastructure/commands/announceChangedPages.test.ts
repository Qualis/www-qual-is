import { readFileSync } from "fs";
import { join } from "path";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const SITEMAP = "<loc>https://www.qual.is/about</loc>";

describe("announceChangedPages", () => {
  let liveWords: string;
  let announcements: { host: string; key: string; urlList: string[] }[];

  beforeEach(async () => {
    liveWords = "Old";
    announcements = [];
    vi.useFakeTimers();
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
    vi.stubGlobal("fetch", async (url: string, request?: RequestInit) => {
      if (url === "https://api.indexnow.org/indexnow") {
        announcements.push(JSON.parse(String(request?.body)));
        return new Response(null, { status: 200 });
      }
      if (url.endsWith("/sitemap.xml")) {
        return new Response(SITEMAP);
      }
      return new Response(
        `<main>${url.startsWith("https://www.qual.is/") ? liveWords : "New"}</main>`
      );
    });
    vi.resetModules();
    await import("./announceChangedPages");
    await vi.advanceTimersByTimeAsync(0);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("should look at the live site again after fifteen seconds", async () => {
    liveWords = "New";
    await vi.advanceTimersByTimeAsync(15_000);

    expect(announcements).toMatchObject([
      { host: "www.qual.is", urlList: ["https://www.qual.is/about"] },
    ]);
  });

  it("should use a key that the site publishes", async () => {
    liveWords = "New";
    await vi.advanceTimersByTimeAsync(15_000);
    const key = announcements[0]?.key;

    expect(
      readFileSync(join(process.cwd(), "public", `${key}.txt`), "utf8")
    ).toBe(key);
  });

  it("should print each step on a line of its own", () => {
    expect(process.stdout.write).toHaveBeenCalledWith(
      "Waiting for these pages to go live:\nhttps://www.qual.is/about\n"
    );
  });
});
