import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RootLayout, { metadata } from "./layout";

vi.mock("next/font/google", () => ({
  Inter: () => ({ className: "inter" }),
}));

vi.mock("@/app/_components/modal/contact-modal", () => ({
  ContactModal: () => null,
}));

type StructuredDataNode = {
  "@type": string;
  name: string;
  description: string;
  areaServed?: unknown;
};

const renderStructuredData = (): StructuredDataNode[] => {
  const html = renderToStaticMarkup(<RootLayout>Page content</RootLayout>);
  const markup = html.match(
    /<script type="application\/ld\+json">(.*?)<\/script>/
  );
  return JSON.parse(markup?.[1] ?? "{}")["@graph"];
};

describe("RootLayout metadata", () => {
  it("should not set a canonical URL when child pages would inherit it", () => {
    expect(metadata.alternates?.canonical).toBeUndefined();
  });

  it("should end every child page title with the site name", () => {
    expect(metadata.title).toMatchObject({ template: "%s | qual.is" });
  });

  it("should keep the full title for the homepage", () => {
    expect(metadata.title).toMatchObject({
      default: "Fractional CTO in Australia | SVO | qual.is",
    });
  });

  it("should say in search results that companies in Australia come first", () => {
    expect(metadata.description).toMatch(
      /^Fractional CTO based in Australia\. .* companies here and overseas /
    );
  });

  it("should share the homepage with the title and description of the search results", () => {
    expect(metadata.openGraph).toMatchObject({
      title: "Fractional CTO in Australia | SVO | qual.is",
      description: metadata.description,
    });
  });

  it("should set only the Twitter card type when child pages would inherit the rest", () => {
    expect(metadata.twitter).toEqual({ card: "summary_large_image" });
  });
});

describe("RootLayout structured data", () => {
  it("should name the website after its domain", () => {
    const website = renderStructuredData().find(
      (node) => node["@type"] === "WebSite"
    );

    expect(website?.name).toBe("qual.is");
  });

  it("should describe only the website, the person and the service", () => {
    const types = renderStructuredData().map((node) => node["@type"]);

    expect(types).toEqual(["WebSite", "Person", "ProfessionalService"]);
  });
});

describe("RootLayout service area", () => {
  it("should name Australia first and leave the rest of the world open", () => {
    const service = renderStructuredData().find(
      (node) => node["@type"] === "ProfessionalService"
    );

    expect(service?.areaServed).toEqual([
      { "@type": "Country", name: "Australia" },
      "Global",
    ]);
  });
});

describe("RootLayout analytics", () => {
  it("should not count moving to a section as a page view", () => {
    const html = renderToStaticMarkup(<RootLayout>Page content</RootLayout>);

    expect(html).toMatch(
      /<script[^>]*umami[^>]* data-exclude-hash="true"[^>]*>/
    );
  });
});
