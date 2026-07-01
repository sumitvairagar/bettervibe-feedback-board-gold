import type { Feedback } from "../domain/feedback.js";
import type { FeedbackRepository } from "./feedback-repository.js";

// In-memory adapter — used for tests and local dev. Because it implements the
// same port as a real DB adapter, the service is identical against either.
export class InMemoryFeedbackRepository implements FeedbackRepository {
  private readonly store = new Map<string, Feedback>();

  async save(feedback: Feedback): Promise<void> {
    this.store.set(feedback.id, feedback);
  }

  async findById(id: string): Promise<Feedback | null> {
    return this.store.get(id) ?? null;
  }

  async list(): Promise<Feedback[]> {
    // Most-voted first, then newest — the natural board ordering.
    return [...this.store.values()].sort(
      (a, b) => b.voterIds.length - a.voterIds.length || b.createdAt.localeCompare(a.createdAt),
    );
  }
}
