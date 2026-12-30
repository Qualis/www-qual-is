import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import AboutLayout, { metadata } from "./layout";
import { faqs } from "./faqs";
import { buildFaqPage } from "@/lib/structuredData";

describe("AboutLayout", () => {
  it("should render children", () => {
    render(
      <AboutLayout>
        <div>About Content</div>
      </AboutLayout>
    );
    expect(screen.getByText("About Content")).toBeInTheDocument();
  });

  it("should mark up the same FAQ that the page shows", () => {
    const { container } = render(<AboutLayout>About Content</AboutLayout>);
    const markup = container.querySelector(
      'script[type="application/ld+json"]'
    );
    expect(JSON.parse(markup?.innerHTML ?? "{}")).toEqual(buildFaqPage(faqs));
  });

  it("should export metadata with the correct title", () => {
    expect(metadata.title).toBe(
      "About Sean Van Osselaer (SVO) | Fractional CTO"
    );
  });

  it("should export metadata with the correct description", () => {
    expect(metadata.description).toBe(
      "Fractional CTO based in Australia, specializing in AI-driven development, scalable architecture, and building high-performing engineering teams."
    );
  });

  it("should export metadata with the correct canonical URL", () => {
    expect(metadata.alternates?.canonical).toBe("https://www.qual.is/about");
  });

  it("should share the site name and image when a link to the page is posted", () => {
    expect(metadata.openGraph).toMatchObject({
      siteName: "qual.is",
      locale: "en_US",
      images: ["https://www.qual.is/assets/open-graph-large.png"],
    });
  });

  it("should export metadata with correct openGraph URL", () => {
    expect(metadata.openGraph).toMatchObject({
      url: "https://www.qual.is/about",
      type: "website",
    });
  });
});
