import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { HttpWebsite } from "./HttpWebsite";

const PAGE = "<title>Title</title><main>Text</main>";

describe("HttpWebsite", () => {
  const fetchPage = vi.fn<typeof fetch>();
  const website = new HttpWebsite("http://localhost:3000");

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchPage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchPage.mockReset();
  });

  const answer = (status: number, body: string | null = null) =>
    fetchPage.mockResolvedValue(new Response(body, { status }));

  it("should list the pages in the sitemap", async () => {
    answer(
      200,
      "<urlset><url><loc>https://site.test</loc></url>" +
        "<url><loc>https://site.test/about</loc></url></urlset>"
    );

    expect(await website.getPageUrls()).toEqual([
      "https://site.test",
      "https://site.test/about",
    ]);
  });

  it("should fail when the sitemap lists no pages", async () => {
    answer(200, "<html>Down for maintenance</html>");

    await expect(website.getPageUrls()).rejects.toThrow(
      "http://localhost:3000/sitemap.xml lists no pages"
    );
  });

  it("should fail when the sitemap is not available", async () => {
    answer(503);

    await expect(website.getPageUrls()).rejects.toThrow(
      "http://localhost:3000/sitemap.xml answered 503"
    );
  });

  it("should name the address when it cannot be reached", async () => {
    fetchPage.mockRejectedValue(new TypeError("fetch failed"));

    await expect(website.getPageUrls()).rejects.toThrow(
      "http://localhost:3000/sitemap.xml cannot be reached"
    );
  });

  it("should read a page from its own address when the page names another", async () => {
    answer(200, PAGE);

    await website.getPageWords("https://site.test/posts/new");

    expect(fetchPage).toHaveBeenCalledWith(
      "http://localhost:3000/posts/new",
      expect.anything()
    );
  });

  it("should return the words of a page", async () => {
    answer(200, PAGE);

    expect(await website.getPageWords("https://site.test")).toBe("Title Text");
  });

  it.each([301, 308, 404, 410])(
    "should return no words when the page answers %i",
    async (status) => {
      answer(status);

      expect(await website.getPageWords("https://site.test")).toBeNull();
    }
  );

  it("should not follow a page when it redirects", async () => {
    answer(308);

    await website.getPageWords("https://site.test/old");

    expect(fetchPage).toHaveBeenCalledWith(expect.anything(), {
      redirect: "manual",
    });
  });

  it.each([403, 429, 500])(
    "should fail when the page answers %i",
    async (status) => {
      answer(status);

      await expect(website.getPageWords("https://site.test/a")).rejects.toThrow(
        `http://localhost:3000/a answered ${status}`
      );
    }
  );
});
