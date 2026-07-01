import { describe, it, expect } from "vitest";
import {
  validateNewFeedback,
  createFeedback,
  addVote,
  removeVote,
  voteCount,
  canTransition,
  changeStatus,
  ValidationError,
  type Feedback,
} from "../../src/domain/feedback.js";

const now = new Date("2026-07-01T00:00:00.000Z");
const validInput = { title: "Dark mode", description: "Please add it", category: "feature" };

describe("validateNewFeedback", () => {
  it("accepts a valid input", () => {
    expect(validateNewFeedback(validInput)).toEqual([]);
  });

  it("rejects an empty title", () => {
    expect(validateNewFeedback({ ...validInput, title: "  " })).toContain("title is required");
  });

  it("rejects an over-long title", () => {
    const issues = validateNewFeedback({ ...validInput, title: "x".repeat(81) });
    expect(issues.some((i) => i.includes("80"))).toBe(true);
  });

  it("rejects an unknown category", () => {
    const issues = validateNewFeedback({ ...validInput, category: "nonsense" });
    expect(issues.some((i) => i.includes("category"))).toBe(true);
  });
});

describe("createFeedback", () => {
  it("builds an open item with trimmed fields and no votes", () => {
    const fb = createFeedback({ ...validInput, title: "  Dark mode  " }, "id-1", now);
    expect(fb).toMatchObject({ id: "id-1", title: "Dark mode", status: "open", voterIds: [] });
    expect(fb.createdAt).toBe(now.toISOString());
  });

  it("throws ValidationError on invalid input", () => {
    expect(() => createFeedback({ ...validInput, title: "" }, "id-1", now)).toThrow(ValidationError);
  });
});

describe("voting", () => {
  const base = createFeedback(validInput, "id-1", now);

  it("adds a vote and counts it", () => {
    const voted = addVote(base, "user-1");
    expect(voteCount(voted)).toBe(1);
  });

  it("is idempotent per user", () => {
    const once = addVote(base, "user-1");
    const twice = addVote(once, "user-1");
    expect(voteCount(twice)).toBe(1);
    expect(twice).toBe(once); // returns same object, no wasted allocation
  });

  it("removes a vote", () => {
    const voted = addVote(base, "user-1");
    expect(voteCount(removeVote(voted, "user-1"))).toBe(0);
  });

  it("ignores removing a vote that isn't there", () => {
    expect(removeVote(base, "ghost")).toBe(base);
  });

  it("does not mutate the original", () => {
    addVote(base, "user-1");
    expect(base.voterIds).toEqual([]);
  });
});

describe("status transitions", () => {
  const base: Feedback = createFeedback(validInput, "id-1", now);

  it("allows forward moves", () => {
    expect(canTransition("open", "planned")).toBe(true);
    expect(changeStatus(base, "planned").status).toBe("planned");
  });

  it("blocks backward moves", () => {
    const done = changeStatus(base, "done");
    expect(canTransition("done", "open")).toBe(false);
    expect(() => changeStatus(done, "open")).toThrow(ValidationError);
  });

  it("is a no-op when status is unchanged", () => {
    expect(changeStatus(base, "open")).toBe(base);
  });
});
