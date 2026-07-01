# Feedback Board — Specification

The spec is the source of truth. Code is a regenerable output of this document.

## Goal
Let users submit product feedback, upvote items they care about, and let the
team move items through a status pipeline. Small on purpose — the point is the
*quality bar*, not the feature count.

## Entities
### Feedback
| Field | Type | Rules |
|-------|------|-------|
| id | string | server-generated, unique |
| title | string | required, trimmed, ≤ 80 chars |
| description | string | trimmed, ≤ 2000 chars |
| category | enum | `bug` \| `feature` \| `improvement` |
| status | enum | `open` \| `planned` \| `in_progress` \| `done` |
| voterIds | string[] | unique per user (one vote each) |
| createdAt | ISO string | server-set |

## Use cases
1. **Submit feedback** — validate input; reject invalid before persisting.
2. **List feedback** — ordered by vote count desc, then newest first.
3. **Upvote / remove upvote** — idempotent per user.
4. **Change status** — forward-only: `open → planned → in_progress → done`.
   Backward transitions are rejected.

## Invariants
- A user can never count as more than one vote on an item.
- Status never moves backward.
- No invalid Feedback is ever persisted.

## Non-goals (v1)
- AuthN/AuthZ (userId is passed in; wiring a provider is a later story).
- A real database (in-memory adapter ships; the port is defined for Postgres/Convex).
- Pagination (the board is small; add when list > a few hundred items).

## Acceptance
Every use case and invariant above has a corresponding test. Coverage gate ≥ 85%.
