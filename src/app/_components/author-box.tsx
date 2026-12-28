import Image from "next/image";
import Link from "next/link";
import type { Author } from "@/interfaces/author";
import { findSiteAuthor } from "@/lib/siteAuthor";

type Props = {
  author: Author;
};

export function AuthorBox({ author }: Props) {
  const siteAuthor = findSiteAuthor(author.name);

  if (!siteAuthor) {
    return null;
  }

  return (
    <aside
      aria-label="About the author"
      className="max-w-2xl mx-auto my-12 flex flex-col sm:flex-row items-center gap-6 rounded-2xl bg-primary/5 dark:bg-accent-1/5 p-6 text-center sm:text-left"
    >
      <Image
        src={author.picture}
        alt=""
        width={96}
        height={96}
        className="w-24 h-24 shrink-0 rounded-full shadow-md"
      />
      <div>
        <p className="text-xl font-bold text-primary dark:text-primary-dark">
          {siteAuthor.name}
        </p>
        <p className="mt-1 text-base leading-relaxed text-accent-3 dark:text-accent-1">
          {siteAuthor.bio}
        </p>
        <Link
          href="/about"
          className="mt-3 inline-block font-semibold text-primary underline underline-offset-4 dark:text-primary-dark"
        >
          More about {siteAuthor.name}
        </Link>
      </div>
    </aside>
  );
}
