import { Metadata } from "next";
import { Hero } from "@/app/_components/hero";
import { PinnedStage } from "@/app/_components/pinned-stage";
import { LatestPosts } from "@/app/_components/latest-posts";
import { Services } from "@/app/_components/services";
import { getAllPosts } from "@/app/lib/api";
import { summarizePost } from "@/lib/transformers";

const LATEST_POSTS_SHOWN = 3;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://www.qual.is",
  },
};

export default async function Index() {
  const latestPosts = await Promise.all(
    getAllPosts().slice(0, LATEST_POSTS_SHOWN).map(summarizePost)
  );

  return (
    <main>
      <PinnedStage>
        <Hero />
      </PinnedStage>
      <Services />
      <LatestPosts posts={latestPosts} />
    </main>
  );
}
