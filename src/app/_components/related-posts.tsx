import Link from "next/link";
import { PostNavigationLink } from "@/interfaces/postNavigation";

type Props = {
  posts: PostNavigationLink[];
};

export function RelatedPosts({ posts }: Props) {
  if (posts.length === 0) {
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
      </ul>
    </nav>
  );
}
