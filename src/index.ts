import { randomUUID } from "node:crypto";
import { FeedbackService, type ServiceDeps } from "./service/feedback-service.js";
import { InMemoryFeedbackRepository } from "./repository/in-memory-feedback-repository.js";

// Composition root — the one place that wires concrete implementations together.
// Everything below this file depends only on interfaces.
export function createFeedbackService(overrides: Partial<ServiceDeps> = {}): FeedbackService {
  return new FeedbackService({
    repository: new InMemoryFeedbackRepository(),
    generateId: randomUUID,
    clock: () => new Date(),
    ...overrides,
  });
}

export { FeedbackService, NotFoundError } from "./service/feedback-service.js";
export * from "./domain/feedback.js";
