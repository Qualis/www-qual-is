import cn from "classnames";
import { PostSummary } from "@/interfaces/post";
import CoverImageWithTitle from "./cover-image-with-title";
import DateFormatter from "./date-formatter";
import { TopicLabel } from "./topic-label";

type Props = {
  post: PostSummary;
  isShown: boolean;
  canSlide: boolean;
};

export function PostCard({ post, isShown, canSlide }: Props) {
  const { slug, title, topic, date, minutes, excerpt, cover } = post;

  return (
    <li
      className={cn(
        "[&>a>svg]:min-h-0 [&>a>svg]:basis-0 [&>a]:aspect-auto [&>a]:min-h-60 [&_h3]:text-lg [&_h3]:leading-snug",
        !isShown && "hidden unscripted:block"
      )}
      style={{ viewTransitionName: canSlide ? `post-${slug}` : undefined }}
    >
      <CoverImageWithTitle
        slug={slug}
        title={title}
        topic={topic}
        cover={cover}
      />
      <div className="mt-3 flex flex-wrap gap-x-3 text-sm text-accent-3 dark:text-accent-1">
        <TopicLabel topic={topic} /> <DateFormatter dateString={date} />{" "}
        <span>{minutes} min read</span>
      </div>
      <p className="mt-1 line-clamp-3 text-base leading-relaxed">{excerpt}</p>
    </li>
  );
}
