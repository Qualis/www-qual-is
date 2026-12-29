"use client";

import { useState, useRef, useLayoutEffect } from "react";
import { flushSync } from "react-dom";
import { PostSummary } from "@/interfaces/post";
import { HeroPost } from "./hero-post";
import { MorePosts } from "./more-posts";
import styles from "./topic-filter.module.css";

type TopicFilterProps = {
  topics: string[];
  allPosts: PostSummary[];
};

function ignoreInterruption() {}

function slideToNewPlaces(changePosts: () => void) {
  const { matches: isReducedMotionPreferred } = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  if (isReducedMotionPreferred || !("startViewTransition" in document)) {
    changePosts();
    return;
  }
  document
    .startViewTransition(() => flushSync(changePosts))
    .ready.catch(ignoreInterruption);
}

function toggleTopic(
  topic: string,
  selectedTopics: string[],
  topics: string[]
) {
  const isOnlyOneSelected =
    selectedTopics.length === 1 && selectedTopics[0] === topic;
  if (isOnlyOneSelected) {
    return topics;
  }
  return selectedTopics.includes(topic)
    ? selectedTopics.filter((selected) => selected !== topic)
    : [...selectedTopics, topic];
}

export function TopicFilter({ topics, allPosts }: TopicFilterProps) {
  const [selectedTopics, setSelectedTopics] = useState<string[]>(topics);
  const [shownTopics, setShownTopics] = useState<string[]>(topics);
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const buttons = containerRef.current?.querySelectorAll("button");
    let maxWidth = 0;

    buttons?.forEach((button) => {
      button.style.width = "auto";
      const buttonWidth = button.getBoundingClientRect().width;
      maxWidth = Math.max(maxWidth, buttonWidth);
    });

    if (maxWidth > 0) {
      buttons?.forEach((button) => {
        button.style.width = `${maxWidth}px`;
      });
    }
  }, [topics]);

  const handleTopicToggle = (topic: string) => {
    const toggle = (current: string[]) => toggleTopic(topic, current, topics);
    setSelectedTopics(toggle);
    slideToNewPlaces(() => setShownTopics(toggle));
  };

  const shownPosts =
    shownTopics.length === topics.length
      ? allPosts
      : allPosts.filter((post) => shownTopics.includes(post.topic));
  const heroPost = shownPosts[0];
  const morePosts = shownPosts.slice(1);

  return (
    <>
      <div className="mb-8">
        <h2 className="text-primary dark:text-primary-dark mb-6 text-lg md:text-2xl font-bold tracking-tighter leading-tight text-center">
          Topic Filters
        </h2>
        <div
          className="flex flex-wrap justify-center gap-3 text-sm"
          ref={containerRef}
        >
          {topics.map((topic) => (
            <button
              key={topic}
              onClick={() => handleTopicToggle(topic)}
              aria-pressed={selectedTopics.includes(topic)}
              className={`
                border transition-colors duration-200 font-bold py-2 px-5 capitalize rounded-md flex items-center gap-2
                ${styles.topicButton}
                ${!selectedTopics.includes(topic) ? styles.disabled : ""}
                ${
                  selectedTopics.includes(topic)
                    ? "bg-primary border-primary text-white"
                    : "border-primary/40 text-accent-3 hover:bg-accent-1 hover:text-primary hover:border-primary"
                }
              `}
            >
              {selectedTopics.includes(topic) ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-highlight dark:text-highlight-dark"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-accent-3/60"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
              {topic}
            </button>
          ))}
        </div>
      </div>

      {heroPost && <HeroPost key={heroPost.slug} post={heroPost} />}

      {morePosts.length > 0 ? (
        <MorePosts posts={morePosts} />
      ) : (
        !heroPost && (
          <div className="text-center py-10">
            No posts found for the selected topics.
          </div>
        )
      )}
    </>
  );
}
