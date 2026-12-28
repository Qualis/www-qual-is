import Link from "next/link";
import { PostTitle } from "@/app/_components/post-title";
import DateFormatter from "./date-formatter";
import { OptimizedImage } from "./optimized-image";
import { findSiteAuthor } from "@/lib/siteAuthor";

type Props = {
  title: string;
  coverImage: string;
  date?: string;
  lastModified?: string | undefined;
  topic?: string;
  authorName?: string;
};

function Byline({ authorName }: { authorName: string }) {
  const siteAuthor = findSiteAuthor(authorName);

  return (
    <div>
      By{" "}
      {siteAuthor ? (
        <Link href="/about" rel="author">
          {siteAuthor.name}
        </Link>
      ) : (
        authorName
      )}
    </div>
  );
}

export function PostHeader({
  title,
  coverImage: _coverImage,
  date,
  lastModified,
  topic,
  authorName,
}: Props) {
  const bannerImage = topic
    ? `/assets/blog/categories/${topic}-banner.png`
    : null;

  return (
    <div className="w-full">
      <div className="my-6 md:mb-8 flex flex-col gap-1 text-lg text-primary dark:text-primary-dark text-center">
        {authorName && <Byline authorName={authorName} />}
        {date && (
          <div>
            Published on <DateFormatter dateString={date} />
          </div>
        )}
        {lastModified && (
          <div>
            Updated on <DateFormatter dateString={lastModified} />
          </div>
        )}
      </div>
      <div className="flex flex-col items-center w-full">
        <div className="post-title-wrapper w-full h-24 md:h-32 lg:h-36 flex items-center justify-center bg-black dark:bg-black">
          <PostTitle>{title}</PostTitle>
        </div>
        {bannerImage && (
          <div className="bg-black post-banner-image w-full">
            <OptimizedImage
              src={bannerImage}
              alt={`${topic} banner`}
              width={1920}
              height={400}
              priority={true}
              className="block"
            />
          </div>
        )}
      </div>
    </div>
  );
}
