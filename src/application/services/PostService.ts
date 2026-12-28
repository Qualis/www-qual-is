import { Post } from "@/interfaces/post";
import { IPostRepository } from "@/domain/repositories/IPostRepository";
import {
  PostNavigation,
  PostNavigationLink,
} from "@/interfaces/postNavigation";
import { GetPostBySlugUseCase } from "../use-cases/GetPostBySlug";
import { GetAllPostsUseCase } from "../use-cases/GetAllPosts";
import { GetAllTopicsUseCase } from "../use-cases/GetAllTopics";
import { GetPostNavigationUseCase } from "../use-cases/GetPostNavigation";
import { GetPostsByTopicUseCase } from "../use-cases/GetPostsByTopic";
import { GetRelatedPostsUseCase } from "../use-cases/GetRelatedPosts";

export class PostService {
  private readonly getPostBySlugUseCase: GetPostBySlugUseCase;
  private readonly getAllPostsUseCase: GetAllPostsUseCase;
  private readonly getAllTopicsUseCase: GetAllTopicsUseCase;
  private readonly getPostNavigationUseCase: GetPostNavigationUseCase;
  private readonly getPostsByTopicUseCase: GetPostsByTopicUseCase;
  private readonly getRelatedPostsUseCase: GetRelatedPostsUseCase;

  constructor(postRepository: IPostRepository) {
    this.getPostBySlugUseCase = new GetPostBySlugUseCase(postRepository);
    this.getAllPostsUseCase = new GetAllPostsUseCase(postRepository);
    this.getAllTopicsUseCase = new GetAllTopicsUseCase(postRepository);
    this.getPostNavigationUseCase = new GetPostNavigationUseCase(
      postRepository
    );
    this.getPostsByTopicUseCase = new GetPostsByTopicUseCase(postRepository);
    this.getRelatedPostsUseCase = new GetRelatedPostsUseCase(postRepository);
  }

  getPostBySlug(slug: string): Post | null {
    return this.getPostBySlugUseCase.execute(slug);
  }

  getAllPosts(): Post[] {
    return this.getAllPostsUseCase.execute();
  }

  getAllTopics(): string[] {
    return this.getAllTopicsUseCase.execute();
  }

  getPostNavigation(slug: string): PostNavigation {
    return this.getPostNavigationUseCase.execute(slug);
  }

  getPostsByTopic(topic: string): Post[] {
    return this.getPostsByTopicUseCase.execute(topic);
  }

  getRelatedPosts(slug: string): PostNavigationLink[] {
    return this.getRelatedPostsUseCase.execute(slug);
  }
}
