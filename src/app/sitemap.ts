import { MetadataRoute } from "next";
import { Post } from "@/interfaces/post";
import { getAllPosts, getAllTopics, getPostsByTopic } from "@/app/lib/api";

function getMostRecentPostDate([mostRecentPost]: Post[]): Date {
  return mostRecentPost ? new Date(mostRecentPost.date) : new Date();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.qual.is";
  const posts = getAllPosts();

  const mostRecentPostDate = getMostRecentPostDate(posts);

  const postEntries = posts.map((post) => ({
    url: `${baseUrl}/posts/${post.slug}`,
    lastModified: new Date(post.lastModified ?? post.date),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const topicEntries = getAllTopics().map((topic) => ({
    url: `${baseUrl}/blog/${topic}`,
    lastModified: getMostRecentPostDate(getPostsByTopic(topic)),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const routes = [
    {
      url: baseUrl,
      lastModified: mostRecentPostDate,
      changeFrequency: "weekly" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: mostRecentPostDate,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    ...topicEntries,
    ...postEntries,
  ];

  return routes;
}
