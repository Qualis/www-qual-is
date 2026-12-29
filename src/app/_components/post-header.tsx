import Link from "next/link";
import { PostTitle } from "@/app/_components/post-title";
import DateFormatter from "./date-formatter";
import { CoverDrawing } from "./cover-drawing";
import { PostCover } from "@/interfaces/post";
import { findSiteAuthor } from "@/lib/siteAuthor";

type Props = {
  title: string;
  cover: PostCover;
  topic: string;
  date?: string;
  authorName?: string;
};

function Byline({ authorName }: { authorName: string }) {
  const siteAuthor = findSiteAuthor(authorName);

  return (
    <div className="text-center">
      By{" "}
      {siteAuthor ? (
        <Link href="/about" rel="author" className="!text-inherit">
          {siteAuthor.nameWithInitials}
        </Link>
      ) : (
        authorName
      )}
    </div>
  );
}

const BANNER_COLORS = {
  paper: "fill-quiet dark:fill-quiet-dark",
  accent: "fill-[var(--topic-mark)] stroke-[var(--topic-mark-edge)]",
  accentLine: "stroke-[var(--topic-mark)]",
  tick: "stroke-[var(--on-topic)]",
};

export function PostHeader({ title, cover, topic, date, authorName }: Props) {
  return (
    <div className="w-full">
      <div className="mb-2 mt-4 text-sm leading-6 text-accent-3 dark:text-accent-1">
        {authorName && <Byline authorName={authorName} />}
        {date && (
          <div>
            Published on <DateFormatter dateString={date} />
          </div>
        )}
      </div>
      <div className="not-prose grid grid-cols-1 items-center border-b-[12px] border-[var(--topic)] bg-quiet text-accent-3 [print-color-adjust:exact] dark:bg-quiet-dark dark:text-accent-1 md:min-h-80 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col items-start gap-4 pb-7 md:gap-6 md:py-10">
          <span className="bg-[var(--topic)] py-1.5 pl-5 pr-6 text-lg font-bold capitalize leading-snug text-[var(--on-topic)] md:pl-8 md:pr-9 md:text-xl">
            {topic}
          </span>
          <PostTitle>{title}</PostTitle>
        </div>
        <CoverDrawing
          cover={cover}
          colors={BANNER_COLORS}
          className="order-first h-52 w-full px-4 pb-5 pt-6 md:order-none md:h-72 md:px-6"
          lineClassName="motion-safe:animate-connect-dots"
        />
      </div>
    </div>
  );
}
