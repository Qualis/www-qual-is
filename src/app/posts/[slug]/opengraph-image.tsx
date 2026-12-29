import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getPostBySlug, getAllPosts } from "@/app/lib/api";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

interface LabelColors {
  readonly background: string;
  readonly text: string;
}

const DEFAULT_COLORS: LabelColors = { background: "#1D3FC4", text: "#FFFFFF" };

const TOPIC_COLORS: Record<string, LabelColors> = {
  engineer: DEFAULT_COLORS,
  lead: { background: "#2C94EE", text: "#060D26" },
  manage: { background: "#E0F0FF", text: "#060D26" },
  think: { background: "#F56A1D", text: "#060D26" },
};

export default async function OgImage(props: {
  params: Promise<{ slug: string }>;
}) {
  const params = await props.params;
  const post = getPostBySlug(params.slug);

  if (!post) {
    return notFound();
  }

  const label = TOPIC_COLORS[post.topic] ?? DEFAULT_COLORS;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px",
          background: "#060D26",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
          }}
        >
          <div style={{ display: "flex" }}>
            <span
              style={{
                padding: "8px 20px",
                borderRadius: "999px",
                fontSize: "20px",
                background: label.background,
                color: label.text,
                textTransform: "uppercase",
                letterSpacing: "2px",
              }}
            >
              {post.topic}
            </span>
          </div>
          <h1
            style={{
              fontSize: "56px",
              fontWeight: 700,
              color: "#FFFFFF",
              lineHeight: 1.2,
              margin: 0,
            }}
          >
            {post.title}
          </h1>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: "24px",
              color: "#E0F0FF",
            }}
          >
            qual.is
          </span>
          <span
            style={{
              fontSize: "20px",
              color: "#2C94EE",
            }}
          >
            {post.author.name}
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}
