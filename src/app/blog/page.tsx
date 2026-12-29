import { format } from "date-fns";
import { Metadata } from "next";
import { BlogIntro } from "../_components/blog-intro";
import { PostFinder } from "../_components/post-finder";
import { getAllPosts, getAllTopics } from "@/app/lib/api";
import { HOME_OG_IMAGE_URL, SITE_OPEN_GRAPH } from "@/lib/constants";
import { summarizePost } from "@/lib/transformers";

const DESCRIPTION =
  "Insights on technical architecture, leadership strategies, process improvement, and hands-on software engineering practices. Complete with working code and real-world examples from scaling engineering teams.";

export const metadata: Metadata = {
  title: "Engineering Blog | Sean Van Osselaer",
  description: DESCRIPTION,
  keywords:
    "Engineering blog, technical architecture, leadership strategies, software engineering, team scaling, process improvement, Sean Van Osselaer, SVO",
  openGraph: {
    ...SITE_OPEN_GRAPH,
    images: [HOME_OG_IMAGE_URL],
    title: "Engineering Blog | Sean Van Osselaer",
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
      <BlogIntro heading="Engineering Musings" description={DESCRIPTION}>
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
      </BlogIntro>

      <section className="pb-20 bg-accent-1/30 dark:bg-accent-3/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PostFinder
            topics={topics}
            posts={allPosts}
            builtOn={format(new Date(), "yyyy-MM-dd")}
          />
        </div>
      </section>
    </main>
  );
}
