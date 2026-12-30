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

export type CoverPartKind =
  | "line"
  | "accentLine"
  | "bold"
  | "thick"
  | "detail"
  | "fine"
  | "dash"
  | "tick"
  | "shape"
  | "paper"
  | "solid"
  | "faint"
  | "accent"
  | "glass"
  | "ink"
  | "white"
  | "plainWhite"
  | "yellow"
  | "lightBlue"
  | "blue"
  | "mainBlue";

export type CoverPart = readonly [kind: CoverPartKind, path: string];

export type PostCover = readonly CoverPart[];

export interface PostSummary
  extends Pick<Post, "slug" | "title" | "date" | "topic" | "excerpt"> {
  readonly minutes: number;
  readonly cover: PostCover;
}
