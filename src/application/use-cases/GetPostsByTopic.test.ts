import { describe, it, expect, beforeEach } from "vitest";
import { GetPostsByTopicUseCase } from "./GetPostsByTopic";
import { InMemoryPostRepository } from "@/infrastructure/repositories/InMemoryPostRepository";

describe("GetPostsByTopicUseCase", () => {
  let repository: InMemoryPostRepository;
  let useCase: GetPostsByTopicUseCase;

  beforeEach(() => {
    repository = new InMemoryPostRepository();
    useCase = new GetPostsByTopicUseCase(repository);
    repository.addPost(
      "older",
      { title: "Older", date: "2025-01-01", topic: "lead" },
      "Content"
    );
    repository.addPost(
      "other",
      { title: "Other", date: "2025-01-02", topic: "think" },
      "Content"
    );
    repository.addPost(
      "newer",
      { title: "Newer", date: "2025-01-03", topic: "lead" },
      "Content"
    );
  });

  it("should return only the posts of the topic, newest first", () => {
    const slugs = useCase.execute("lead").map((post) => post.slug);

    expect(slugs).toEqual(["newer", "older"]);
  });

  it("should return no posts when the topic has none", () => {
    expect(useCase.execute("manage")).toEqual([]);
  });
});
