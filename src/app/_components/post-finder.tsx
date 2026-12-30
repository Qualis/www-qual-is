"use client";

import cn from "classnames";
import { format } from "date-fns";
import { useSearchParams } from "next/navigation";
import {
  ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { PostSummary } from "@/interfaces/post";
import {
  AGES,
  ANY,
  EVERY_POST,
  findPosts,
  POSTS_PER_STEP,
  PostQuery,
  readPostQuery,
  writePostQuery,
} from "@/lib/postQuery";
import { OUTLINED_BUTTON } from "./button-styles";
import { FilterPanel } from "./filter-panel";
import { PostCard } from "./post-card";
import { useHiddenPanel } from "./use-hidden-panel";

type Props = {
  topics: string[];
  posts: PostSummary[];
  builtOn: string;
  children: ReactNode;
};

const SLIDING_POSTS = 4;
const HEADER_HEIGHT = 64;
const ADDRESS_PAUSE = 1000;
const NO_FILTERS = { search: "", topic: ANY, age: ANY };

function ignoreInterruption() {}

function neverChange() {
  return ignoreInterruption;
}

function getToday() {
  return format(new Date(), "yyyy-MM-dd");
}

function slideToNewPlaces(changePosts: () => void) {
  const { matches: isReducedMotionPreferred } = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  if (isReducedMotionPreferred || !("startViewTransition" in document)) {
    changePosts();
    return;
  }
  document.startViewTransition(changePosts).ready.catch(ignoreInterruption);
}

function getTop(element: Element | null | undefined) {
  return element?.getBoundingClientRect().top ?? 0;
}

function findFirstInView(list: Element | null) {
  return [...(list?.children ?? [])].find(
    (post) => getTop(post) >= HEADER_HEIGHT
  );
}

function AddressWatcher({ onChange }: { onChange: () => void }) {
  const address = useSearchParams();
  useLayoutEffect(onChange, [address, onChange]);
  return null;
}

function getActiveFilters({ topic, age, search }: PostQuery) {
  return [
    { label: topic, isActive: topic !== ANY, removal: { topic: ANY } },
    {
      label: AGES.find(({ value }) => value === age)?.label,
      isActive: age !== ANY,
      removal: { age: ANY },
    },
    {
      label: `“${search.trim()}”`,
      isActive: search.trim() !== "",
      removal: { search: "" },
    },
  ].filter(({ isActive }) => isActive);
}

export function PostFinder({ topics, posts, builtOn, children }: Props) {
  const [query, setQuery] = useState(EVERY_POST);
  const [shownQuery, setShownQuery] = useState(EVERY_POST);
  const today = useSyncExternalStore(neverChange, getToday, () => builtOn);
  const { isHidden, setIsHidden } = useHiddenPanel();
  const latestQuery = useRef(EVERY_POST);
  const knownAddress = useRef(writePostQuery(EVERY_POST));
  const addressPause = useRef<ReturnType<typeof setTimeout>>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const followAddress = useCallback(() => {
    const next = readPostQuery(window.location.search, topics);
    const address = writePostQuery(next);
    if (address !== knownAddress.current) {
      knownAddress.current = address;
      latestQuery.current = next;
      setQuery(next);
      setShownQuery(next);
    }
  }, [topics]);

  useEffect(() => () => clearTimeout(addressPause.current), []);

  const writeAddress = () => {
    const address = writePostQuery(latestQuery.current);
    const isBehind = address !== knownAddress.current;
    if (isBehind) {
      knownAddress.current = address;
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${address}`
      );
    }
    return isBehind;
  };

  const writeAddressNowAndThen = () => {
    if (addressPause.current === undefined && writeAddress()) {
      addressPause.current = setTimeout(() => {
        addressPause.current = undefined;
        writeAddressNowAndThen();
      }, ADDRESS_PAUSE);
    }
  };

  const remember = (change: Partial<PostQuery>) => {
    const next = { ...latestQuery.current, limit: POSTS_PER_STEP, ...change };
    latestQuery.current = next;
    setQuery(next);
    return next;
  };

  const showFirstPosts = () => {
    if (getTop(heading.current) < HEADER_HEIGHT) {
      heading.current?.scrollIntoView();
    }
  };

  const slideTo = (change: Partial<PostQuery>) => {
    remember(change);
    writeAddress();
    slideToNewPlaces(() => {
      flushSync(() => setShownQuery(latestQuery.current));
      showFirstPosts();
    });
  };

  const search = (text: string) => {
    flushSync(() => setShownQuery(remember({ search: text })));
    writeAddressNowAndThen();
    showFirstPosts();
  };

  const removeFilters = (change: Partial<PostQuery>) => {
    heading.current?.focus({ preventScroll: true });
    slideTo(change);
  };

  const showMore = () => {
    const { limit } = latestQuery.current;
    flushSync(() => setShownQuery(remember({ limit: limit + POSTS_PER_STEP })));
    writeAddress();
    list.current
      ?.querySelectorAll<HTMLElement>("a[href^='/posts/']")
      .item(limit)
      ?.focus({ preventScroll: true });
  };

  const goToPosts = () => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView();
  };

  const pushPanelAside = (isAside: boolean) => {
    const post = findFirstInView(list.current);
    const oldTop = getTop(post);
    flushSync(() => setIsHidden(isAside));
    window.scrollBy({ top: getTop(post) - oldTop, behavior: "instant" });
  };

  const foundPosts = findPosts(posts, shownQuery, today);
  const remaining = foundPosts.length - shownQuery.limit;
  const activeFilters = getActiveFilters(query);
  const contentEdges = cn(
    "lg:pr-[var(--page-edge)]",
    isHidden ? "lg:pl-[max(2.5rem,calc(var(--page-edge)-5rem))]" : "lg:pl-10"
  );

  return (
    <div className="[container-type:inline-size]">
      <Suspense>
        <AddressWatcher onChange={followAddress} />
      </Suspense>
      <div className="grid grid-cols-1 [--page-edge:max(2rem,calc(50cqw-38rem))] lg:grid-cols-[auto_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <div
          className={cn(
            "px-4 pb-10 pt-16 sm:px-6 lg:col-start-2 lg:row-start-1 lg:pt-12",
            contentEdges
          )}
        >
          {children}
        </div>
        <FilterPanel
          query={query}
          topics={topics}
          countPosts={(change) =>
            findPosts(posts, { ...query, ...change }, today).length
          }
          onChange={slideTo}
          onSearch={search}
          onSearchEnd={writeAddress}
          onDone={goToPosts}
          isHidden={isHidden}
          onHide={pushPanelAside}
        />
        <section
          aria-labelledby="found-posts"
          className={cn(
            "px-4 pb-20 pt-6 sm:px-6 lg:col-start-2 lg:row-start-2 lg:pt-0",
            contentEdges
          )}
        >
          <div className="mb-5 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2">
            <h2
              id="found-posts"
              ref={heading}
              tabIndex={-1}
              aria-live="polite"
              className="text-xl font-bold text-accent-3 outline-none dark:text-accent-1"
            >
              {foundPosts.length} {foundPosts.length === 1 ? "post" : "posts"}
            </h2>
            {activeFilters.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activeFilters.map(({ label, removal }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => removeFilters(removal)}
                    className="rounded-full bg-accent-2 px-4 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-accent-1 dark:bg-accent-1/10 dark:text-accent-1 dark:hover:bg-primary"
                  >
                    <span className="sr-only">Remove </span>
                    <span className="inline-block first-letter:uppercase">
                      {label}
                    </span>{" "}
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
                {activeFilters.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeFilters(NO_FILTERS)}
                    className="px-1 py-1.5 text-sm font-semibold text-primary underline underline-offset-4 hover:text-accent-3 dark:text-primary-dark dark:hover:text-accent-1"
                  >
                    Clear all
                  </button>
                )}
              </div>
            )}
          </div>
          {foundPosts.length > 0 ? (
            <ul
              ref={list}
              className={cn(
                "grid grid-cols-1 gap-x-7 gap-y-9 sm:grid-cols-2",
                isHidden && "xl:grid-cols-3"
              )}
            >
              {foundPosts.map((post, index) => (
                <PostCard
                  key={post.slug}
                  post={post}
                  isShown={index < shownQuery.limit}
                  canSlide={index < SLIDING_POSTS}
                />
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl bg-accent-2 px-6 py-12 text-center text-lg text-accent-3 dark:bg-accent-1/5 dark:text-accent-1">
              <p>No posts match these filters.</p>
              <button
                type="button"
                onClick={() => removeFilters(NO_FILTERS)}
                className="mt-4 font-bold text-primary underline underline-offset-4 dark:text-primary-dark"
              >
                Clear all filters
              </button>
            </div>
          )}
          {remaining > 0 && (
            <div className="mt-10 text-center unscripted:hidden">
              <button
                type="button"
                onClick={showMore}
                className={`${OUTLINED_BUTTON} px-8 py-3`}
              >
                Show {Math.min(remaining, POSTS_PER_STEP)} more
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
