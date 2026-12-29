import cn from "classnames";
import { useId, useState } from "react";
import { flushSync } from "react-dom";
import { AGES, ANY, PostQuery } from "@/lib/postQuery";
import { findTopic } from "@/lib/topics";
import { FILLED_BUTTON, OUTLINED_BUTTON } from "./button-styles";

interface Option {
  readonly value: string;
  readonly label: string;
  readonly summary?: string | undefined;
  readonly dot?: string | undefined;
}

type ChoicesProps = {
  legend: string;
  options: readonly Option[];
  chosen: string;
  countPosts: (value: string) => number;
  onChoose: (value: string) => void;
};

type Props = {
  query: PostQuery;
  topics: readonly string[];
  countPosts: (change: Partial<PostQuery>) => number;
  onChange: (change: Partial<PostQuery>) => void;
  onSearch: (search: string) => void;
  onDone: () => void;
};

const TOPIC_DOTS = new Map([
  ["engineer", "bg-topic-engineer"],
  ["lead", "bg-topic-lead"],
  ["manage", "bg-topic-manage"],
  ["think", "bg-topic-think"],
]);

function getOptionColors(isChosen: boolean, isFilter: boolean) {
  if (!isChosen) {
    return "hover:bg-accent-1 dark:hover:bg-accent-1/10";
  }
  return isFilter
    ? "bg-primary text-accent-1"
    : "bg-accent-1 ring-[1.5px] ring-inset ring-primary dark:bg-transparent dark:ring-primary-dark";
}

function Choices({
  legend,
  options,
  chosen,
  countPosts,
  onChoose,
}: ChoicesProps) {
  const name = useId();

  return (
    <fieldset className="mt-6">
      <legend className="mb-2 text-base font-bold">{legend}</legend>
      {options.map(({ value, label, summary, dot }) => {
        const count = countPosts(value);
        const isChosen = value === chosen;
        const isUnavailable = count === 0 && !isChosen;
        return (
          <label
            key={value}
            className={cn(
              "relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 leading-tight outline-offset-2 outline-primary transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] dark:outline-primary-dark",
              isUnavailable
                ? "opacity-60"
                : `cursor-pointer ${getOptionColors(isChosen, value !== ANY)}`
            )}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={isChosen}
              disabled={isUnavailable}
              onChange={() => onChoose(value)}
              autoComplete="off"
              className="sr-only"
            />
            {dot && (
              <span
                aria-hidden="true"
                className={cn(
                  "h-3.5 w-3.5 shrink-0 rounded-full border-[1.5px]",
                  isChosen
                    ? "border-accent-1"
                    : "border-accent-3 dark:border-accent-1",
                  dot
                )}
              />
            )}
            <span>
              <span className="block font-semibold first-letter:uppercase">
                {label}
              </span>{" "}
              {summary && <span className="block text-sm">{summary}</span>}
            </span>{" "}
            <span className="ml-auto text-sm tabular-nums">
              {count}
              <span className="sr-only">
                {count === 1 ? " post" : " posts"}
              </span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function FilterPanel({
  query,
  topics,
  countPosts,
  onChange,
  onSearch,
  onDone,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const optionsId = useId();
  const activeFilters = [query.topic, query.age].filter(
    (value) => value !== ANY
  ).length;
  const found = countPosts({});

  const topicOptions = [
    { value: ANY, label: "All topics" },
    ...topics.map((topic) => ({
      value: topic,
      label: topic,
      summary: findTopic(topic)?.summary,
      dot: TOPIC_DOTS.get(topic),
    })),
  ];

  const close = () => {
    flushSync(() => setIsOpen(false));
    onDone();
  };

  return (
    <div
      role="search"
      aria-label="Posts"
      className="text-accent-3 dark:text-accent-1 unscripted:hidden lg:sticky lg:top-[5.5rem] lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:rounded-2xl lg:bg-accent-2 lg:p-5 lg:dark:bg-accent-1/5"
    >
      <label className="relative block">
        <span className="sr-only">Search posts</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          aria-hidden="true"
          className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary dark:text-primary-dark"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M16.5 16.5L21 21" />
        </svg>
        <input
          type="search"
          value={query.search}
          onChange={({ target }) => onSearch(target.value)}
          placeholder="Search posts"
          autoComplete="off"
          className="w-full rounded-full border border-primary/70 bg-accent-1 py-2.5 pl-11 pr-4 text-base outline-offset-2 outline-primary placeholder:text-accent-3/75 focus-visible:outline focus-visible:outline-[3px] dark:border-primary-dark dark:bg-accent-3 dark:outline-primary-dark dark:placeholder:text-accent-1/75"
        />
      </label>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={optionsId}
        onClick={() => setIsOpen(!isOpen)}
        className={`${OUTLINED_BUTTON} mt-3 w-full px-4 py-2 lg:hidden`}
      >
        {activeFilters > 0 ? `Filters (${activeFilters})` : "Filters"}
      </button>
      <div
        id={optionsId}
        className={cn(
          "mt-3 rounded-2xl bg-accent-2 px-4 pb-4 pt-px dark:bg-accent-1/5 lg:mt-0 lg:block lg:bg-transparent lg:p-0 lg:dark:bg-transparent",
          !isOpen && "hidden"
        )}
      >
        <Choices
          legend="Topic"
          options={topicOptions}
          chosen={query.topic}
          countPosts={(topic) => countPosts({ topic })}
          onChoose={(topic) => onChange({ topic })}
        />
        <Choices
          legend="Published"
          options={AGES}
          chosen={query.age}
          countPosts={(age) => countPosts({ age })}
          onChoose={(age) => onChange({ age })}
        />
        <button
          type="button"
          onClick={close}
          className={`${FILLED_BUTTON} mt-5 w-full px-4 py-2.5 lg:hidden`}
        >
          Show {found} {found === 1 ? "post" : "posts"}
        </button>
      </div>
    </div>
  );
}
