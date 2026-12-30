import { Post } from "@/interfaces/post";
import { IPostRepository } from "@/domain/repositories/IPostRepository";
import { GetAllPostsUseCase } from "./GetAllPosts";

export class GetPostsByTopicUseCase {
  private readonly getAllPostsUseCase: GetAllPostsUseCase;

  constructor(postRepository: IPostRepository) {
    this.getAllPostsUseCase = new GetAllPostsUseCase(postRepository);
  }

  execute(topic: string): Post[] {
    return this.getAllPostsUseCase
      .execute()
      .filter((post) => post.topic === topic);
  }
}
