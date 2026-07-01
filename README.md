# Feedback Board (gold reference)

A small, deliberately well-built feedback-board service. This is the
**BetterVibe "Built Right" reference** — what handoff-ready, scalable,
vibe-coded output is supposed to look like. It scores ~100 on
`bettervibe-audit`; its deliberately-messy twin (`../feedback-board-messy`)
scores ~30. Same feature, opposite quality.

## What it demonstrates
- Layered architecture (domain / service / repository port + adapter)
- Pure, injectable domain logic — deterministic and testable
- Strict TypeScript, no `any`
- ~90%+ test coverage with a CI gate
- Typed errors mapped cleanly to intent
- A written [SPEC](./SPEC.md) and [ARCHITECTURE](./ARCHITECTURE.md), plus this README

## Quick start
```bash
npm install
npm run lint
npm run typecheck
npm run test          # or: npm run test:coverage
```

## Usage
```ts
import { createFeedbackService } from "./src/index.js";

const board = createFeedbackService();
const item = await board.submit({
  title: "Dark mode",
  description: "Please add a dark theme",
  category: "feature",
});
await board.upvote(item.id, "user-123");
const ranked = await board.list(); // most-voted first
```

See [SPEC.md](./SPEC.md) for the rules and [ARCHITECTURE.md](./ARCHITECTURE.md)
for why it's shaped this way.
