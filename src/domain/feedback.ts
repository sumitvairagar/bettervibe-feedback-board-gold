// Domain layer — pure, no I/O. All rules about what a valid Feedback is and how
// it may change live here, so they can be tested in isolation and reused by any
// transport (HTTP, queue, CLI).

export const CATEGORIES = ["bug", "feature", "improvement"] as const;
export type Category = (typeof CATEGORIES)[number];

export const STATUSES = ["open", "planned", "in_progress", "done"] as const;
export type Status = (typeof STATUSES)[number];

export interface Feedback {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: Category;
  readonly status: Status;
  readonly voterIds: readonly string[];
  readonly createdAt: string;
}

export interface NewFeedbackInput {
  title: string;
  description: string;
  category: string;
}

export class ValidationError extends Error {
  constructor(public readonly issues: string[]) {
    super(`Invalid feedback: ${issues.join("; ")}`);
    this.name = "ValidationError";
  }
}

const TITLE_MAX = 80;
const DESCRIPTION_MAX = 2000;

/** Returns a list of human-readable problems; empty means valid. */
export function validateNewFeedback(input: NewFeedbackInput): string[] {
  const issues: string[] = [];
  const title = input.title?.trim() ?? "";
  const description = input.description?.trim() ?? "";

  if (title.length === 0) issues.push("title is required");
  else if (title.length > TITLE_MAX) issues.push(`title must be <= ${TITLE_MAX} characters`);

  if (description.length > DESCRIPTION_MAX) issues.push(`description must be <= ${DESCRIPTION_MAX} characters`);

  if (!CATEGORIES.includes(input.category as Category)) {
    issues.push(`category must be one of: ${CATEGORIES.join(", ")}`);
  }
  return issues;
}

/** Pure factory. Throws ValidationError so callers never build an invalid item. */
export function createFeedback(input: NewFeedbackInput, id: string, now: Date): Feedback {
  const issues = validateNewFeedback(input);
  if (issues.length > 0) throw new ValidationError(issues);
  return {
    id,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category as Category,
    status: "open",
    voterIds: [],
    createdAt: now.toISOString(),
  };
}

/** Idempotent: a user may only count once. Returns a new object (immutable). */
export function addVote(feedback: Feedback, userId: string): Feedback {
  if (feedback.voterIds.includes(userId)) return feedback;
  return { ...feedback, voterIds: [...feedback.voterIds, userId] };
}

export function removeVote(feedback: Feedback, userId: string): Feedback {
  if (!feedback.voterIds.includes(userId)) return feedback;
  return { ...feedback, voterIds: feedback.voterIds.filter((id) => id !== userId) };
}

export function voteCount(feedback: Feedback): number {
  return feedback.voterIds.length;
}

// Only forward transitions are allowed; you can't un-ship work.
const ALLOWED_TRANSITIONS: Record<Status, Status[]> = {
  open: ["planned", "in_progress", "done"],
  planned: ["in_progress", "done"],
  in_progress: ["done"],
  done: [],
};

export function canTransition(from: Status, to: Status): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function changeStatus(feedback: Feedback, to: Status): Feedback {
  if (feedback.status === to) return feedback;
  if (!canTransition(feedback.status, to)) {
    throw new ValidationError([`cannot move status from ${feedback.status} to ${to}`]);
  }
  return { ...feedback, status: to };
}
