import { PostSummary } from "@/interfaces/post";
import { PostPreview } from "./post-preview";

type Props = {
  posts: PostSummary[];
};

const SLIDING_POSTS = 4;

export function MorePosts({ posts }: Props) {
  return (
    <section>
      <h2 className="text-primary dark:text-primary-dark mb-8 text-xl md:text-3xl lg:text-4xl font-bold tracking-tighter leading-tight text-center [view-transition-name:more-posts]">
        More Musings
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-16 lg:gap-x-32 gap-y-10 md:gap-y-16 mb-20">
        {posts.map((post, index) => (
          <PostPreview
            key={post.slug}
            post={post}
            canSlide={index < SLIDING_POSTS}
          />
        ))}
      </div>
    </section>
  );
}
