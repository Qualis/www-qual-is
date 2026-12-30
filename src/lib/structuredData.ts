import type { Faq } from "@/interfaces/faq";
import type { Post } from "@/interfaces/post";
import { findSiteAuthor, SITE_AUTHOR } from "./siteAuthor";

const SITE_URL = "https://www.qual.is";
const ABOUT_URL = `${SITE_URL}/about`;

const SITE_PERSON = {
  "@type": "Person",
  "@id": SITE_AUTHOR.url,
  name: SITE_AUTHOR.name,
  url: SITE_AUTHOR.url,
};

function buildAuthor(name: string) {
  return findSiteAuthor(name) ? SITE_PERSON : { "@type": "Person", name };
}

export function buildBlogPosting(post: Post) {
  const postUrl = `${SITE_URL}/posts/${post.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.date,
    dateModified: post.lastModified ?? post.date,
    author: buildAuthor(post.author.name),
    description: post.excerpt,
    abstract: post.inBrief,
    image: `${postUrl}/opengraph-image`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
    publisher: SITE_PERSON,
  };
}

export function buildFaqPage(faqs: readonly Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${ABOUT_URL}#faq`,
    name: "Fractional CTO Services FAQ",
    url: ABOUT_URL,
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };
}
