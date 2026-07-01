# Architecture

Layered / ports-and-adapters. Dependencies point inward — the domain knows
nothing about the outside world.

```
          ┌─────────────────────────────┐
          │        composition root       │  src/index.ts
          │  (wires concrete adapters)    │
          └───────────────┬──────────────┘
                          │
                          ▼
   ┌───────────────────────────────────────────┐
   │                 service                      │  src/service/
   │  orchestrates use cases, throws typed errors │
   │  depends on FeedbackRepository (a port)      │
   └───────────────┬───────────────┬─────────────┘
                  │               │
                  ▼               ▼
        ┌──────────────┐   ┌────────────────────┐
        │    domain     │   │  repository (port)  │  src/repository/
        │  pure rules   │   │  + in-memory adapter │
        │  no I/O       │   │  (swap for a real DB)│
        └──────────────┘   └────────────────────┘
```

## Why it's shaped this way
- **Domain is pure** (`src/domain/feedback.ts`): validation, voting, status
  transitions are plain functions with no I/O, so they're trivially testable and
  reusable by any transport.
- **Service depends on an interface**, not a database. Swapping the in-memory
  store for Postgres/Convex is one new file at the edge — no domain changes.
- **Dependencies are injected** (`generateId`, `clock`), so tests are
  deterministic and there are no hidden globals.
- **Errors are typed** (`ValidationError`, `NotFoundError`), so a transport layer
  can map them to HTTP status codes without string-matching messages.

## Where a real app grows
- Add an HTTP adapter (Next route / Express) that calls `FeedbackService`.
- Add a `PostgresFeedbackRepository implements FeedbackRepository`.
- Add auth middleware that resolves `userId` before calling the service.

None of the above touches the domain. That's the point.
