import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { IndexNowSearchEngines } from "./IndexNowSearchEngines";

describe("IndexNowSearchEngines", () => {
  const send = vi.fn<typeof fetch>();
  const searchEngines = new IndexNowSearchEngines("site.test", "the-key");

  beforeEach(() => {
    vi.stubGlobal("fetch", send);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    send.mockReset();
  });

  it("should send every page in one request", async () => {
    send.mockResolvedValue(new Response(null, { status: 200 }));

    await searchEngines.announce(["https://site.test", "https://site.test/a"]);

    expect(send.mock.calls).toEqual([
      [
        "https://api.indexnow.org/indexnow",
        {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify({
            host: "site.test",
            key: "the-key",
            urlList: ["https://site.test", "https://site.test/a"],
          }),
        },
      ],
    ]);
  });

  it("should succeed when the key is still to be checked", async () => {
    send.mockResolvedValue(new Response(null, { status: 202 }));

    await expect(
      searchEngines.announce(["https://site.test"])
    ).resolves.toBeUndefined();
  });

  it("should fail when the pages are refused", async () => {
    send.mockResolvedValue(new Response("Key not found", { status: 403 }));

    await expect(searchEngines.announce(["https://site.test"])).rejects.toThrow(
      "IndexNow answered 403: Key not found"
    );
  });
});
