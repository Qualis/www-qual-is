import { type Author } from "./author";

export type Post = {
  slug: string;
  title: string;
  searchTitle?: string;
  date: string;
  lastModified?: string;
  coverImage: string;
  topic: string;
  related?: string[];
  author: Author;
  excerpt: string;
  searchDescription?: string;
  inBrief?: string;
  ogImage: {
    url: string;
  };
  content: string;
};

export type CoverDot = readonly [x: number, y: number];

export interface PostCover {
  readonly dots: readonly CoverDot[];
  readonly backgroundDots: readonly CoverDot[];
}

export interface PostSummary
  extends Pick<Post, "slug" | "title" | "date" | "topic" | "excerpt"> {
  readonly minutes: number;
  readonly cover: PostCover;
}
