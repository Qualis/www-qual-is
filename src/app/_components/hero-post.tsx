import { PostSummary } from "@/interfaces/post";
import { PostPreview } from "./post-preview";

type Props = {
  post: PostSummary;
};

export function HeroPost({ post }: Props) {
  return (
    <section className="mb-10 sm:mx-0 md:max-w-5xl lg:max-w-4xl xl:max-w-3xl md:mx-auto">
      <PostPreview post={post} canSlide />
    </section>
  );
}
