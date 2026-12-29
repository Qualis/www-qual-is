import { format } from "date-fns";
import { Metadata } from "next";
import { PostFinder } from "../_components/post-finder";
import { getAllPosts, getAllTopics } from "@/app/lib/api";
import { HOME_OG_IMAGE_URL, SITE_OPEN_GRAPH } from "@/lib/constants";
import { summarizePost } from "@/lib/transformers";

const DESCRIPTION =
  "Posts on software architecture, engineering leadership and better processes, with working code and real examples, plus guides to hiring a fractional CTO.";

const INTRODUCTION =
  "Insights on technical architecture, leadership strategies, process improvement, and hands-on software engineering practices. Complete with working code and real-world examples from scaling engineering teams.";

export const metadata: Metadata = {
  title: "Engineering Blog | Sean Van Osselaer (SVO)",
  description: DESCRIPTION,
  keywords:
    "Engineering blog, technical architecture, leadership strategies, software engineering, team scaling, process improvement, Sean Van Osselaer, SVO",
  openGraph: {
    ...SITE_OPEN_GRAPH,
    images: [HOME_OG_IMAGE_URL],
    title: "Engineering Blog | Sean Van Osselaer (SVO)",
    description: DESCRIPTION,
    url: "https://www.qual.is/blog",
    type: "website",
  },
  alternates: {
    canonical: "https://www.qual.is/blog",
  },
};

export default async function BlogPage() {
  const allPosts = await Promise.all(getAllPosts().map(summarizePost));
  const topics = getAllTopics();

  return (
    <main>
      <PostFinder
        topics={topics}
        posts={allPosts}
        builtOn={format(new Date(), "yyyy-MM-dd")}
      >
        <div className="text-center lg:text-left">
          <h1 className="mb-6 text-4xl font-bold text-primary dark:text-primary-dark md:text-5xl">
            Engineering Musings
          </h1>
          <p className="max-w-4xl text-xl leading-relaxed text-accent-3 dark:text-accent-1">
            {INTRODUCTION}
          </p>
          <a
            href="/feed.xml"
            aria-label="RSS Feed"
            className="inline-block mt-4 text-accent-3/50 dark:text-accent-1/50 hover:text-primary dark:hover:text-primary-dark transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <circle cx="6.18" cy="17.82" r="2.18" />
              <path d="M4 4.44v2.83c7.03 0 12.73 5.7 12.73 12.73h2.83c0-8.59-6.97-15.56-15.56-15.56zm0 5.66v2.83c3.9 0 7.07 3.17 7.07 7.07h2.83c0-5.47-4.43-9.9-9.9-9.9z" />
            </svg>
          </a>
        </div>
      </PostFinder>
    </main>
  );
}
