import Footer from "@/app/_components/footer";
import { JsonLd } from "@/app/_components/json-ld";
import { Navigation } from "@/app/_components/navigation";
import { HOME_OG_IMAGE_URL, SITE_OPEN_GRAPH } from "@/lib/constants";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import cn from "classnames";

import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Engineering Leadership & Fractional CTO | SVO | qual.is",
    template: "%s | qual.is",
  },
  description: `Fractional CTO and engineering leadership specialist. AI-driven development, scalable architecture for growing companies.`,
  metadataBase: new URL("https://www.qual.is"),
  keywords: `Sean Van Osselaer, SVO, fractional CTO, engineering leadership, technical strategy, fractional CTO Australia`,
  authors: [{ name: "Sean Van Osselaer", url: "https://www.qual.is" }],
  creator: "Sean Van Osselaer",
  publisher: "Sean Van Osselaer",
  openGraph: {
    ...SITE_OPEN_GRAPH,
    title: "Engineering Leadership & Fractional CTO | SVO | qual.is",
    description:
      "Fractional CTO and engineering leadership specialist. AI-driven development, scalable architecture for growing companies.",
    url: "https://www.qual.is",
    images: [HOME_OG_IMAGE_URL],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-mode="system"
      data-scroll-behavior="smooth"
    >
      <head>
        <script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="dd0b2581-9ffc-4bcb-8423-6973b138c1e4"
          data-domains="qual.is,www.qual.is"
          data-exclude-hash="true"
        ></script>
        <link
          rel="apple-touch-icon"
          sizes="152x152"
          href="/favicon/apple-icon-152x152.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/favicon/apple-icon-180x180.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="192x192"
          href="/favicon/android-icon-192x192.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="96x96"
          href="/favicon/favicon-96x96.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon/favicon-16x16.png"
        />
        <link rel="manifest" href="/favicon/site.webmanifest" />
        <link rel="shortcut icon" href="/favicon/favicon.ico" />
        <meta name="msapplication-TileColor" content="#1D3FC4" />
        <meta
          name="msapplication-config"
          content="/favicon/browserconfig.xml"
        />
        <meta name="theme-color" content="#1D3FC4" />
        <link rel="alternate" type="application/rss+xml" href="/feed.xml" />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": "https://www.qual.is/#website",
                name: "qual.is",
                url: "https://www.qual.is",
                description:
                  "Fractional CTO and engineering leadership specialist. AI-driven development, scalable architecture for growing companies.",
                author: { "@id": "https://www.qual.is/about" },
              },
              {
                "@type": "Person",
                "@id": "https://www.qual.is/about",
                name: "Sean Van Osselaer",
                givenName: "Sean",
                familyName: "Van Osselaer",
                alternateName: "SVO",
                url: "https://www.qual.is",
                jobTitle: "Fractional CTO",
                description:
                  "Fractional CTO specializing in AI-driven development, scalable architecture, and building high-performing engineering teams.",
                sameAs: [
                  "https://github.com/svo",
                  "https://www.linkedin.com/in/5v0/",
                ],
              },
              {
                "@type": "ProfessionalService",
                "@id": "https://www.qual.is/#service",
                name: "Fractional CTO Services",
                provider: { "@id": "https://www.qual.is/about" },
                serviceType: "Fractional CTO Services",
                description:
                  "Engineering leadership, AI-driven development strategy, software architecture, team scaling, and technical strategy consulting.",
                areaServed: "Global",
                url: "https://www.qual.is/about",
              },
            ],
          }}
        />
      </head>
      <body
        className={cn(
          inter.className,
          "bg-accent-1 text-accent-3 dark:bg-accent-3 dark:text-accent-1"
        )}
      >
        <div id="__next" className="min-h-screen">
          <Navigation />
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
