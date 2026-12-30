import { IPostRepository } from "@/domain/repositories/IPostRepository";
import { Post } from "@/interfaces/post";
import { PostNavigationLink } from "@/interfaces/postNavigation";
import { GetPostBySlugUseCase } from "./GetPostBySlug";

export class GetRelatedPostsUseCase {
  private readonly getPostBySlugUseCase: GetPostBySlugUseCase;

  constructor(postRepository: IPostRepository) {
    this.getPostBySlugUseCase = new GetPostBySlugUseCase(postRepository);
  }

  execute(slug: string): PostNavigationLink[] {
    const relatedSlugs = this.getPostBySlugUseCase.execute(slug)?.related ?? [];

    return relatedSlugs
      .map((relatedSlug) => this.getPostBySlugUseCase.execute(relatedSlug))
      .filter((post): post is Post => post !== null)
      .map((post) => ({ slug: post.slug, title: post.title }));
  }
}
