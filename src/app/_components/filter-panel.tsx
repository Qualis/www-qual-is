import cn from "classnames";
import { useId, useState } from "react";
import { flushSync } from "react-dom";
import { AGES, ANY, PostQuery } from "@/lib/postQuery";
import { findTopic } from "@/lib/topics";
import { FILLED_BUTTON } from "./button-styles";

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
  onSearchEnd: () => void;
  onDone: () => void;
  isHidden: boolean;
  onHide: (isHidden: boolean) => void;
};

const TOPIC_DOTS = new Map([
  ["engineer", "bg-topic-engineer"],
  ["lead", "bg-topic-lead"],
  ["manage", "bg-topic-manage"],
  ["think", "bg-topic-think"],
]);

function getOptionColors(isChosen: boolean, isFilter: boolean) {
  if (!isChosen) {
    return "hover:bg-accent-2 dark:hover:bg-accent-1/10";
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
  onSearchEnd,
  onDone,
  isHidden,
  onHide,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const optionsId = useId();
  const activeFilters = [query.topic, query.age].filter(
    (value) => value !== ANY
  ).length;
  const filtersLabel =
    activeFilters > 0 ? `Filters (${activeFilters})` : "Filters";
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
      className="px-4 text-accent-3 dark:text-accent-1 sm:px-6 unscripted:hidden lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:border-r lg:border-primary/10 lg:bg-quiet lg:px-0 lg:dark:border-accent-1/10 lg:dark:bg-accent-1/5"
    >
      <div
        className={cn(
          "lg:sticky lg:top-[calc(4rem+1px)] lg:max-h-[calc(100vh-4rem-1px)] lg:overflow-y-auto lg:py-6",
          isHidden
            ? "lg:w-20 lg:px-2"
            : "lg:w-[calc(var(--page-edge)+18.5rem)] lg:pl-[var(--page-edge)] lg:pr-6"
        )}
      >
        <div className="hidden items-center justify-between lg:flex">
          {!isHidden && <h2 className="text-lg font-bold">Filters</h2>}
          <button
            type="button"
            onClick={() => onHide(!isHidden)}
            className={cn(
              "flex items-center rounded-xl text-sm font-semibold text-primary outline-offset-2 outline-primary transition-colors hover:bg-accent-2 focus-visible:outline focus-visible:outline-[3px] dark:text-primary-dark dark:outline-primary-dark dark:hover:bg-accent-1/10",
              isHidden
                ? "w-full flex-col gap-1 py-2"
                : "-mr-2 min-h-11 gap-1.5 px-3"
            )}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <path
                d={
                  isHidden
                    ? "M6 6l6 6-6 6M13 6l6 6-6 6"
                    : "M18 6l-6 6 6 6M11 6l-6 6 6 6"
                }
              />
            </svg>
            {isHidden ? (
              <span>
                <span className="sr-only">Show </span>
                {filtersLabel}
              </span>
            ) : (
              <span>
                Hide<span className="sr-only"> filters</span>
              </span>
            )}
          </button>
        </div>
        <div className={cn("lg:mt-3", isHidden && "lg:hidden")}>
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
              onBlur={onSearchEnd}
              placeholder="Search posts"
              autoComplete="off"
              className="w-full rounded-full border border-primary/70 bg-accent-1 py-2.5 pl-11 pr-4 text-base outline-offset-2 outline-primary placeholder:text-accent-3/75 focus-visible:outline focus-visible:outline-[3px] dark:border-primary-dark dark:bg-accent-3 dark:outline-primary-dark dark:placeholder:text-accent-1/75"
            />
          </label>
          <div className="mt-3 rounded-3xl border border-primary/70 dark:border-primary-dark lg:mt-0 lg:border-0">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={optionsId}
              onClick={() => setIsOpen(!isOpen)}
              className="flex min-h-12 w-full items-center gap-3 rounded-3xl px-4 text-left font-semibold outline-offset-2 outline-primary focus-visible:outline focus-visible:outline-[3px] dark:outline-primary-dark lg:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
                className="h-5 w-5 text-primary dark:text-primary-dark"
              >
                <path d="M4 7h16M7 12h10M10 17h4" />
              </svg>
              <span className="flex-1">{filtersLabel}</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={cn(
                  "h-6 w-6 text-primary motion-safe:transition-transform dark:text-primary-dark",
                  isOpen && "rotate-180"
                )}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div
              id={optionsId}
              className={cn(
                "mx-4 border-t border-primary/20 pb-4 dark:border-primary-dark/40 lg:mx-0 lg:block lg:border-0 lg:pb-0",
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
        </div>
      </div>
    </div>
  );
}
