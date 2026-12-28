import { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIntro } from "@/app/_components/blog-intro";
import { HeroPost } from "@/app/_components/hero-post";
import { MorePosts } from "@/app/_components/more-posts";
import { TopicNav } from "@/app/_components/topic-nav";
import { getAllTopics, getPostsByTopic } from "@/app/lib/api";
import { HOME_OG_IMAGE_URL, SITE_OPEN_GRAPH } from "@/lib/constants";
import { findTopic } from "@/lib/topics";
import { summarizePost } from "@/lib/transformers";

type Params = {
  params: Promise<{
    topic: string;
  }>;
};

export default async function TopicPage(props: Params) {
  const { topic: slug } = await props.params;
  const topic = findTopic(slug);
  const [heroPost, ...morePosts] = await Promise.all(
    getPostsByTopic(slug).map(summarizePost)
  );

  if (!topic || !heroPost) {
    return notFound();
  }

  return (
    <main>
      <BlogIntro heading={topic.heading} description={topic.description}>
        <TopicNav topics={getAllTopics()} currentTopic={slug} />
      </BlogIntro>

      <section className="pt-10 pb-20 bg-accent-1/30 dark:bg-accent-3/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HeroPost post={heroPost} />
          {morePosts.length > 0 && <MorePosts posts={morePosts} />}
        </div>
      </section>
    </main>
  );
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const { topic: slug } = await props.params;
  const topic = findTopic(slug);

  if (!topic) {
    return notFound();
  }

  const { title, description } = topic;
  const url = `https://www.qual.is/blog/${slug}`;

  return {
    title,
    description,
    openGraph: {
      ...SITE_OPEN_GRAPH,
      images: [HOME_OG_IMAGE_URL],
      title,
      description,
      url,
      type: "website",
    },
    alternates: {
      canonical: url,
    },
  };
}

export function generateStaticParams() {
  return getAllTopics().map((topic) => ({ topic }));
}
