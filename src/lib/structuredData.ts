import type { Faq } from "@/interfaces/faq";
import type { Post } from "@/interfaces/post";

const SITE_URL = "https://www.qual.is";
const ABOUT_URL = `${SITE_URL}/about`;

const SITE_AUTHOR = {
  "@type": "Person",
  "@id": ABOUT_URL,
  name: "Sean Van Osselaer",
  url: ABOUT_URL,
};

const SITE_AUTHOR_NAMES = ["SVO", SITE_AUTHOR.name];

function buildAuthor(name: string) {
  return SITE_AUTHOR_NAMES.includes(name)
    ? SITE_AUTHOR
    : { "@type": "Person", name };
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
    image: `${postUrl}/opengraph-image`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
    publisher: SITE_AUTHOR,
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
