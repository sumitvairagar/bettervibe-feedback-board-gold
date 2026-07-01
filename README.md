# Feedback Board

[![Launch Readiness](https://img.shields.io/badge/Launch_Readiness-100%2F100_%28A%29-brightgreen)](./LAUNCH-READINESS.md)
[![CI](https://github.com/sumitvairagar/bettervibe-feedback-board-gold/actions/workflows/ci.yml/badge.svg)](https://github.com/sumitvairagar/bettervibe-feedback-board-gold/actions)
[![Coverage](https://img.shields.io/badge/coverage-100%25_lines-brightgreen)](./vitest.config.ts)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](./tsconfig.json)

A small, deliberately well-built feedback-board service. Users submit feedback,
upvote what matters, and the team moves items through a status pipeline.

This is the **BetterVibe "Built Right" reference** — what handoff-ready,
scalable, vibe-coded output is supposed to look like. It scores **100/100 (A)**
on [`bettervibe-audit`](./LAUNCH-READINESS.md). Its deliberately-messy twin,
[`feedback-board-messy`](https://github.com/sumitvairagar/bettervibe-feedback-board-messy),
scores **16/100 (F)**. Same feature, opposite quality.

## Contents
- [Launch Readiness](#launch-readiness)
- [What it demonstrates](#what-it-demonstrates)
- [Quick start](#quick-start)
- [Usage](#usage)
- [Project structure](#project-structure)
- [Docs](#docs)

## Launch Readiness
👉 **[Read the full Launch Readiness Report →](./LAUNCH-READINESS.md)**

| Category | Score |
|---|---|
| 🧪 Test Coverage | 100% |
| 🔐 Security | 100% |
| 🏗️ Architecture & Maintainability | 100% |
| 🔁 Repetition (DRY) | 100% |
| ⚙️ CI / CD | 100% |
| 📄 Documentation & Handoff | 100% |

## What it demonstrates
- **Layered architecture** — pure domain → service → repository port + adapter
- **Injectable, deterministic domain logic** — no hidden `Date.now()` or globals
- **Strict TypeScript**, zero `any`
- **~100% line coverage** with a CI gate that fails the build below 85%
- **Typed errors** (`ValidationError`, `NotFoundError`) mapped cleanly to intent
- A written [SPEC](./SPEC.md) and [ARCHITECTURE](./ARCHITECTURE.md)

## Quick start
```bash
npm install
npm run lint        # eslint, no warnings
npm run typecheck   # tsc --noEmit, strict
npm test            # 21 tests
npm run test:coverage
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
await board.setStatus(item.id, "planned"); // forward-only pipeline

const ranked = await board.list(); // most-voted first, then newest
```

Swapping the in-memory store for a real database is one new file that implements
`FeedbackRepository` — no domain or service changes. That's the point.

## Project structure
```
src/
  domain/       # pure rules: validation, voting, status transitions (no I/O)
  repository/   # FeedbackRepository port + in-memory adapter
  service/      # use-case orchestration, typed errors
  index.ts      # composition root — wires concrete adapters
test/           # domain + service tests (deterministic, injected clock/ids)
```

## Docs
- [SPEC.md](./SPEC.md) — the rules, treated as the source of truth
- [ARCHITECTURE.md](./ARCHITECTURE.md) — why it's shaped this way
- [LAUNCH-READINESS.md](./LAUNCH-READINESS.md) — the full audit report

---
Built as a reference by [BetterVibe](https://github.com/sumitvairagar) — vibe code that survives contact with a real dev team.
