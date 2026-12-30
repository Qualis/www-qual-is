import cn from "classnames";
import Link from "next/link";

type Props = {
  topics: string[];
  currentTopic: string;
};

export function TopicNav({ topics, currentTopic }: Props) {
  const pages = [
    { name: "All posts", href: "/blog" },
    ...topics.map((topic) => ({ name: topic, href: `/blog/${topic}` })),
  ];

  return (
    <nav aria-label="Topics" className="mt-8">
      <ul className="flex flex-wrap justify-center gap-3 text-sm font-bold">
        {pages.map(({ name, href }) => {
          const isCurrent = name === currentTopic;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "block rounded-md border border-primary px-5 py-2 first-letter:uppercase transition-colors duration-200",
                  isCurrent
                    ? "bg-primary text-white"
                    : "text-primary hover:bg-primary/10 dark:border-primary-dark dark:text-primary-dark"
                )}
              >
                {name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
