import {
  createFeedback,
  addVote,
  removeVote,
  changeStatus,
  type Feedback,
  type NewFeedbackInput,
  type Status,
} from "../domain/feedback.js";
import type { FeedbackRepository } from "../repository/feedback-repository.js";

export class NotFoundError extends Error {
  constructor(id: string) {
    super(`Feedback not found: ${id}`);
    this.name = "NotFoundError";
  }
}

// Injected so the service stays deterministic and testable — no hidden calls to
// Date.now() or a global uuid inside the logic.
export interface ServiceDeps {
  repository: FeedbackRepository;
  generateId: () => string;
  clock: () => Date;
}

export class FeedbackService {
  constructor(private readonly deps: ServiceDeps) {}

  async submit(input: NewFeedbackInput): Promise<Feedback> {
    const feedback = createFeedback(input, this.deps.generateId(), this.deps.clock());
    await this.deps.repository.save(feedback);
    return feedback;
  }

  async list(): Promise<Feedback[]> {
    return this.deps.repository.list();
  }

  async upvote(id: string, userId: string): Promise<Feedback> {
    return this.mutate(id, (f) => addVote(f, userId));
  }

  async removeUpvote(id: string, userId: string): Promise<Feedback> {
    return this.mutate(id, (f) => removeVote(f, userId));
  }

  async setStatus(id: string, status: Status): Promise<Feedback> {
    return this.mutate(id, (f) => changeStatus(f, status));
  }

  // Single load → transform → save path, so each mutation reads as just its rule.
  private async mutate(id: string, transform: (f: Feedback) => Feedback): Promise<Feedback> {
    const current = await this.deps.repository.findById(id);
    if (!current) throw new NotFoundError(id);
    const updated = transform(current);
    await this.deps.repository.save(updated);
    return updated;
  }
}
