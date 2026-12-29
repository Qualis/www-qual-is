export interface RawPostData {
  slug: string;
  frontMatter: Record<string, unknown>;
  content: string;
}

export interface IPostRepository {
  getAllSlugs(): string[];
  getRawPostData(slug: string): RawPostData | null;
}
