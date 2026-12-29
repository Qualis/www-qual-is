import Link from "next/link";
import { findTopic } from "@/lib/topics";

type Props = {
  topic: string;
};

export function TopicLabel({ topic }: Props) {
  const label = (
    <span className="capitalize text-primary dark:text-primary-dark font-bold">
      {topic}
    </span>
  );

  return findTopic(topic) ? (
    <Link
      href={`/blog/${topic}`}
      className="text-primary underline-offset-4 hover:underline dark:text-primary-dark"
    >
      {label}
    </Link>
  ) : (
    label
  );
}
