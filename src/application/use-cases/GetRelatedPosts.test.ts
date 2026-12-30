import { describe, it, expect, beforeEach } from "vitest";
import { GetRelatedPostsUseCase } from "./GetRelatedPosts";
import { InMemoryPostRepository } from "@/infrastructure/repositories/InMemoryPostRepository";

describe("GetRelatedPostsUseCase", () => {
  let repository: InMemoryPostRepository;
  let useCase: GetRelatedPostsUseCase;

  const addPost = (slug: string, title: string, related?: string[]) =>
    repository.addPost(
      slug,
      { title, date: "2025-01-01", topic: "engineer", related },
      "Content"
    );

  beforeEach(() => {
    repository = new InMemoryPostRepository();
    useCase = new GetRelatedPostsUseCase(repository);
  });

  it("should return the related posts in the order the post names them", () => {
    addPost("first", "First", ["third", "second"]);
    addPost("second", "Second");
    addPost("third", "Third");

    expect(useCase.execute("first")).toEqual([
      { slug: "third", title: "Third" },
      { slug: "second", title: "Second" },
    ]);
  });

  it("should return no posts when the post names none", () => {
    addPost("first", "First");

    expect(useCase.execute("first")).toEqual([]);
  });

  it("should return no posts when the post does not exist", () => {
    expect(useCase.execute("missing")).toEqual([]);
  });

  it("should leave out a related post when it does not exist", () => {
    addPost("first", "First", ["missing", "second"]);
    addPost("second", "Second");

    expect(useCase.execute("first")).toEqual([
      { slug: "second", title: "Second" },
    ]);
  });
});
