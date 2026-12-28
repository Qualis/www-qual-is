import Link from "next/link";
import { PostSummary } from "@/interfaces/post";
import { PostPreview } from "./post-preview";

type Props = {
  posts: PostSummary[];
};

export function LatestPosts({ posts }: Props) {
  return (
    <section aria-labelledby="latest-posts" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2
          id="latest-posts"
          className="text-4xl md:text-5xl font-bold text-primary dark:text-primary-dark text-center mb-12"
        >
          Latest Posts
        </h2>
        <div className="grid grid-cols-1 gap-10 max-w-2xl mx-auto mb-12 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-0 lg:max-w-none">
          {posts.map((post) => (
            <PostPreview
              key={post.slug}
              post={post}
              canSlide={false}
              className="lg:grid lg:row-span-4 lg:grid-cols-1 lg:grid-rows-subgrid"
            />
          ))}
        </div>
        <div className="flex flex-col sm:flex-row justify-center">
          <Link
            href="/blog"
            className="border-2 border-primary text-primary dark:text-primary-dark hover:bg-primary hover:text-white font-bold py-4 px-8 text-lg rounded-full transition-all duration-300 text-center"
          >
            All posts
          </Link>
        </div>
      </div>
    </section>
  );
}
