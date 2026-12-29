import { format, parseISO, subMonths } from "date-fns";
import { PostSummary } from "@/interfaces/post";

export const POSTS_PER_STEP = 12;
export const ANY = "any";

interface Choice {
  readonly value: string;
  readonly label: string;
}

export const AGES: readonly Choice[] = [
  { value: ANY, label: "Any time" },
  { value: "3-months", label: "Past 3 months" },
  { value: "year", label: "Past year" },
  { value: "older", label: "Over a year ago" },
];

export const SORTS: readonly Choice[] = [
  { value: "newest", label: "Newest first" },
  { value: "shortest", label: "Shortest read" },
];

export interface PostQuery {
  readonly search: string;
  readonly topic: string;
  readonly age: string;
  readonly sort: string;
  readonly limit: number;
}

export const EVERY_POST: PostQuery = {
  search: "",
  topic: ANY,
  age: ANY,
  sort: "newest",
  limit: POSTS_PER_STEP,
};

type AgeCheck = (date: string, today: string) => boolean;

function isWithinMonths(date: string, today: string, months: number) {
  return date >= format(subMonths(parseISO(today), months), "yyyy-MM-dd");
}

const AGE_CHECKS = new Map<string, AgeCheck>([
  ["3-months", (date, today) => isWithinMonths(date, today, 3)],
  ["year", (date, today) => isWithinMonths(date, today, 12)],
  ["older", (date, today) => !isWithinMonths(date, today, 12)],
]);

function hasAge({ date }: PostSummary, age: string, today: string) {
  const isOfAge = AGE_CHECKS.get(age);
  return !isOfAge || isOfAge(date, today);
}

function getWords(text: string) {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function mentions({ title, excerpt }: PostSummary, search: string) {
  const words = getWords(`${title} ${excerpt}`);
  return getWords(search).every((start) =>
    words.some((word) => word.startsWith(start))
  );
}

function compareDates(one: PostSummary, other: PostSummary) {
  return other.date.localeCompare(one.date);
}

function compareLengths(one: PostSummary, other: PostSummary) {
  return one.minutes - other.minutes || compareDates(one, other);
}

export function findPosts(
  posts: readonly PostSummary[],
  { search, topic, age, sort }: PostQuery,
  today: string
): PostSummary[] {
  return posts
    .filter(
      (post) =>
        (topic === ANY || post.topic === topic) &&
        hasAge(post, age, today) &&
        mentions(post, search)
    )
    .sort(sort === "shortest" ? compareLengths : compareDates);
}

function readChoice(
  value: string | null,
  known: readonly string[],
  fallback: string
) {
  return value !== null && known.includes(value) ? value : fallback;
}

function readLimit(value: string | null) {
  const limit = Number(value);
  return Number.isInteger(limit) && limit > POSTS_PER_STEP
    ? limit
    : POSTS_PER_STEP;
}

export function readPostQuery(
  address: string,
  topics: readonly string[]
): PostQuery {
  const params = new URLSearchParams(address);
  return {
    search: params.get("search") ?? EVERY_POST.search,
    topic: readChoice(params.get("topic"), topics, EVERY_POST.topic),
    age: readChoice(
      params.get("age"),
      AGES.map(({ value }) => value),
      EVERY_POST.age
    ),
    sort: readChoice(
      params.get("sort"),
      SORTS.map(({ value }) => value),
      EVERY_POST.sort
    ),
    limit: readLimit(params.get("limit")),
  };
}

export function writePostQuery(query: PostQuery): string {
  const defaults = new Map<string, unknown>(Object.entries(EVERY_POST));
  const changes = Object.entries(query)
    .filter(([name, value]) => value !== defaults.get(name))
    .map(([name, value]) => [name, String(value)]);
  return changes.length > 0 ? `?${new URLSearchParams(changes)}` : "";
}
