import { Metadata } from "next";
import { JsonLd } from "@/app/_components/json-ld";
import { HOME_OG_IMAGE_URL, SITE_OPEN_GRAPH } from "@/lib/constants";
import { buildFaqPage } from "@/lib/structuredData";
import { faqs } from "./faqs";

export const metadata: Metadata = {
  title: "About Sean Van Osselaer (SVO) | Fractional CTO",
  description:
    "Fractional CTO based in Australia, specializing in AI-driven development, scalable architecture, and building high-performing engineering teams.",
  openGraph: {
    ...SITE_OPEN_GRAPH,
    images: [HOME_OG_IMAGE_URL],
    title: "About Sean Van Osselaer (SVO) | Fractional CTO | qual.is",
    description:
      "Fractional CTO based in Australia, specializing in AI-driven development, scalable architecture, and building high-performing engineering teams.",
    url: "https://www.qual.is/about",
    type: "website",
  },
  alternates: {
    canonical: "https://www.qual.is/about",
  },
};

export default function AboutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {children}
      <JsonLd data={buildFaqPage(faqs)} />
    </>
  );
}
