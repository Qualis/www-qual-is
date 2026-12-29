import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllPosts,
  getPostBySlug,
  getPostNavigation,
  getRelatedPosts,
} from "@/app/lib/api";
import markdownToHtml from "@/lib/markdownToHtml";
import { getPostSections } from "@/lib/readingProgress";
import { summarizePost } from "@/lib/transformers";
import { AuthorBox } from "@/app/_components/author-box";
import Container from "@/app/_components/container";
import { InBrief } from "@/app/_components/in-brief";
import { PostBody } from "@/app/_components/post-body";
import { PostHeader } from "@/app/_components/post-header";
import { PostNavigationComponent } from "@/app/_components/post-navigation";
import { ReadingLine } from "@/app/_components/reading-line";
import { RelatedPosts } from "@/app/_components/related-posts";
import { JsonLd } from "@/app/_components/json-ld";
import { SITE_OPEN_GRAPH } from "@/lib/constants";
import { findSiteAuthor } from "@/lib/siteAuthor";
import { buildBlogPosting } from "@/lib/structuredData";

export default async function Post(props: Params) {
  const params = await props.params;
  const post = getPostBySlug(params.slug);

  if (!post) {
    return notFound();
  }

  const navigation = getPostNavigation(params.slug);
  const content = await markdownToHtml(post.content || "");
  const { cover } = await summarizePost(post);

  return (
    <main>
      <Container>
        <article
          data-topic={post.topic}
          className="topic-colors prose dark:prose-invert lg:prose-xl max-w-none"
        >
          <PostHeader
            title={post.title}
            cover={cover}
            topic={post.topic}
            date={post.date}
            authorName={post.author.name}
          />
          <div className="mt-6 pb-4 mb-4 border-b border-primary/10">
            <PostNavigationComponent navigation={navigation} />
          </div>
          <ReadingLine sections={getPostSections(content)}>
            <InBrief text={post.inBrief} />
            <PostBody content={content} />
          </ReadingLine>
        </article>
        <RelatedPosts posts={getRelatedPosts(params.slug)} topic={post.topic} />
        <AuthorBox author={post.author} />
        <div className="mb-6 mt-6">
          <PostNavigationComponent navigation={navigation} showTitles />
        </div>
        <JsonLd data={buildBlogPosting(post)} />
      </Container>
    </main>
  );
}

type Params = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata(props: Params): Promise<Metadata> {
  const params = await props.params;
  const post = getPostBySlug(params.slug);

  if (!post) {
    return notFound();
  }

  const siteAuthor = findSiteAuthor(post.author.name);
  const author = siteAuthor
    ? { name: siteAuthor.name, url: siteAuthor.url }
    : { name: post.author.name };
  const keywords = `${post.topic}, software development, engineering, tech leadership`;

  return {
    title: post.searchTitle ?? post.title,
    description: post.searchDescription ?? post.excerpt,
    keywords,
    authors: [author],
    openGraph: {
      ...SITE_OPEN_GRAPH,
      title: post.title,
      description: post.excerpt,
      type: "article",
      url: `https://www.qual.is/posts/${post.slug}`,
      publishedTime: post.date,
      ...(post.lastModified && { modifiedTime: post.lastModified }),
      authors: [author.name],
      tags: [
        post.topic,
        "software development",
        "engineering",
        "tech leadership",
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
    alternates: {
      canonical: `https://www.qual.is/posts/${post.slug}`,
    },
  };
}

export async function generateStaticParams() {
  const posts = getAllPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}
