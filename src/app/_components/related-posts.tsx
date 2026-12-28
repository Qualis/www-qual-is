import Link from "next/link";
import { PostNavigationLink } from "@/interfaces/postNavigation";
import { findTopic } from "@/lib/topics";

type Props = {
  posts: PostNavigationLink[];
  topic: string;
};

export function RelatedPosts({ posts, topic }: Props) {
  const topicPage = findTopic(topic);

  if (posts.length === 0 && !topicPage) {
    return null;
  }

  return (
    <nav aria-labelledby="related-posts" className="max-w-2xl mx-auto my-12">
      <h2
        id="related-posts"
        className="text-xl font-bold text-primary dark:text-primary-dark"
      >
        Related posts
      </h2>
      <ul className="mt-4 space-y-3">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/posts/${post.slug}`}
              className="text-lg leading-relaxed text-primary underline underline-offset-4 dark:text-primary-dark"
            >
              {post.title}
            </Link>
          </li>
        ))}
        {topicPage && (
          <li>
            <Link
              href={`/blog/${topicPage.slug}`}
              className="text-lg font-semibold leading-relaxed text-primary underline underline-offset-4 dark:text-primary-dark"
            >
              All posts in {topicPage.heading}
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
