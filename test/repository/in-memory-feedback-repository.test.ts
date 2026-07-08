import { describe, it, expect } from "vitest";
import { InMemoryFeedbackRepository } from "../../src/repository/in-memory-feedback-repository.js";
import type { Feedback } from "../../src/domain/feedback.js";

function makeFeedback(overrides: Partial<Feedback>): Feedback {
  return {
    id: "id-default",
    title: "Some title",
    description: "Some description",
    status: "open",
    voterIds: [],
    createdAt: "2024-01-01T00:00:00.000Z",
    ...overrides,
  } as unknown as Feedback;
}

describe("InMemoryFeedbackRepository", () => {
  it("returns null when finding a feedback that was never saved", async () => {
    const repo = new InMemoryFeedbackRepository();
    const result = await repo.findById("does-not-exist");
    expect(result).toBeNull();
  });

  it("saves and retrieves a feedback by id", async () => {
    const repo = new InMemoryFeedbackRepository();
    const feedback = makeFeedback({ id: "abc" });
    await repo.save(feedback);
    const result = await repo.findById("abc");
    expect(result).toEqual(feedback);
  });

  it("overwrites an existing feedback when saved again with the same id", async () => {
    const repo = new InMemoryFeedbackRepository();
    await repo.save(makeFeedback({ id: "abc", title: "Original" }));
    await repo.save(makeFeedback({ id: "abc", title: "Updated" }));
    const result = await repo.findById("abc");
    expect(result?.title).toBe("Updated");
    const all = await repo.list();
    expect(all).toHaveLength(1);
  });

  it("returns an empty array when listing with no saved feedback", async () => {
    const repo = new InMemoryFeedbackRepository();
    const result = await repo.list();
    expect(result).toEqual([]);
  });

  it("orders feedback with most votes first", async () => {
    const repo = new InMemoryFeedbackRepository();
    const fewVotes = makeFeedback({ id: "few", voterIds: ["v1"], createdAt: "2024-01-01T00:00:00.000Z" });
    const manyVotes = makeFeedback({ id: "many", voterIds: ["v1", "v2", "v3"], createdAt: "2024-01-01T00:00:00.000Z" });
    await repo.save(fewVotes);
    await repo.save(manyVotes);
    const result = await repo.list();
    expect(result.map((f) => f.id)).toEqual(["many", "few"]);
  });

  it("breaks vote ties by newest createdAt first", async () => {
    const repo = new InMemoryFeedbackRepository();
    const older = makeFeedback({ id: "older", voterIds: ["v1"], createdAt: "2024-01-01T00:00:00.000Z" });
    const newer = makeFeedback({ id: "newer", voterIds: ["v1"], createdAt: "2024-06-01T00:00:00.000Z" });
    await repo.save(older);
    await repo.save(newer);
    const result = await repo.list();
    expect(result.map((f) => f.id)).toEqual(["newer", "older"]);
  });
});
