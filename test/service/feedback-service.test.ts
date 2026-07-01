import { describe, it, expect, beforeEach } from "vitest";
import { createFeedbackService } from "../../src/index.js";
import { FeedbackService, NotFoundError } from "../../src/service/feedback-service.js";
import { InMemoryFeedbackRepository } from "../../src/repository/in-memory-feedback-repository.js";
import { ValidationError } from "../../src/domain/feedback.js";

// Deterministic deps: fixed clock + counter ids, so assertions are exact.
function buildService() {
  let counter = 0;
  const repository = new InMemoryFeedbackRepository();
  const service = new FeedbackService({
    repository,
    generateId: () => `id-${++counter}`,
    clock: () => new Date("2026-07-01T00:00:00.000Z"),
  });
  return { service, repository };
}

const input = { title: "Dark mode", description: "Please add it", category: "feature" };

describe("FeedbackService", () => {
  let service: FeedbackService;

  beforeEach(() => {
    service = buildService().service;
  });

  it("submits and lists feedback", async () => {
    const created = await service.submit(input);
    expect(created.id).toBe("id-1");
    const all = await service.list();
    expect(all).toHaveLength(1);
    expect(all[0]?.title).toBe("Dark mode");
  });

  it("rejects invalid submissions before saving", async () => {
    await expect(service.submit({ ...input, title: "" })).rejects.toThrow(ValidationError);
    expect(await service.list()).toHaveLength(0);
  });

  it("upvotes, dedupes, and orders the board by votes", async () => {
    const a = await service.submit({ ...input, title: "A" });
    const b = await service.submit({ ...input, title: "B" });

    await service.upvote(b.id, "u1");
    await service.upvote(b.id, "u2");
    await service.upvote(b.id, "u2"); // duplicate ignored
    await service.upvote(a.id, "u1");

    const board = await service.list();
    expect(board.map((f) => f.title)).toEqual(["B", "A"]);
    expect(board[0]?.voterIds).toHaveLength(2);
  });

  it("can remove an upvote", async () => {
    const a = await service.submit(input);
    await service.upvote(a.id, "u1");
    const after = await service.removeUpvote(a.id, "u1");
    expect(after.voterIds).toHaveLength(0);
  });

  it("moves status forward", async () => {
    const a = await service.submit(input);
    const planned = await service.setStatus(a.id, "planned");
    expect(planned.status).toBe("planned");
  });

  it("throws NotFoundError for unknown ids", async () => {
    await expect(service.upvote("missing", "u1")).rejects.toThrow(NotFoundError);
    await expect(service.setStatus("missing", "done")).rejects.toThrow(NotFoundError);
  });
});

describe("createFeedbackService (composition root)", () => {
  it("wires a working service with real id/clock", async () => {
    const service = createFeedbackService();
    const fb = await service.submit(input);
    expect(fb.id).toBeTruthy();
    expect(fb.status).toBe("open");
  });
});
