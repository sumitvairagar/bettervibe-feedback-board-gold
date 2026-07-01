import type { Feedback } from "../domain/feedback.js";

// Port: the service depends on this interface, not on a concrete database.
// Swap InMemoryFeedbackRepository for a Postgres/Convex adapter without
// touching domain or service code.
export interface FeedbackRepository {
  save(feedback: Feedback): Promise<void>;
  findById(id: string): Promise<Feedback | null>;
  list(): Promise<Feedback[]>;
}
