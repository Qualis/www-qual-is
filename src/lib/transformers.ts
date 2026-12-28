import { Post, PostSummary } from "@/interfaces/post";
import markdownToHtml from "./markdownToHtml";
import { getPostCover } from "./postCover";
import {
  getMinutesLeft,
  getPostSections,
  getReadingNodes,
} from "./readingProgress";
import { TOPICS } from "./topics";

function buildImageUrls(topic: string) {
  const categoryImageUrl = `/assets/blog/categories/${topic}.png`;
  return {
    coverImage: categoryImageUrl,
    ogImage: {
      url: categoryImageUrl,
    },
  };
}

function extractTopicFromCoverImage(coverImage: string): string {
  const match = coverImage.match(/\/assets\/blog\/categories\/([^.]+)\.png/);
  return match?.[1] ?? "uncategorized";
}

export function parsePostData(
  slug: string,
  frontMatter: Record<string, any>,
  content: string
): Post {
  const realSlug = slug.replace(/\.md$/, "");
  const topic =
    frontMatter.topic || extractTopicFromCoverImage(frontMatter.coverImage);

  let coverImage = frontMatter.coverImage;
  let ogImage = frontMatter.ogImage;

  if (frontMatter.topic && (!coverImage || !ogImage?.url)) {
    const imageUrls = buildImageUrls(frontMatter.topic);
    if (!coverImage) coverImage = imageUrls.coverImage;
    if (!ogImage?.url) ogImage = imageUrls.ogImage;
  }

  return {
    ...frontMatter,
    slug: realSlug,
    content,
    topic,
    coverImage,
    ogImage,
  } as Post;
}

export function sortPostsByDate(posts: Post[]): Post[] {
  return [...posts].sort((post1, post2) => (post1.date > post2.date ? -1 : 1));
}

export function filterExistingTopics(posts: Post[]): string[] {
  const topicsSet = new Set(posts.map((post) => post.topic));
  return TOPICS.map(({ slug }) => slug).filter((slug) => topicsSet.has(slug));
}

export async function summarizePost({
  slug,
  title,
  date,
  topic,
  excerpt,
  content,
}: Post): Promise<PostSummary> {
  const nodes = getReadingNodes(getPostSections(await markdownToHtml(content)));
  const words = nodes.reduce((total, node) => total + node.words, 0);
  return {
    slug,
    title,
    date,
    topic,
    excerpt,
    minutes: getMinutesLeft(nodes, 0),
    cover: getPostCover(slug, words),
  };
}
