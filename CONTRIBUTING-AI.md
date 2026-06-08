# Building HackPlatform with Cursor AI

This document explains how the project was structured for **AI-assisted development** in Cursor. It is included in the portfolio so reviewers can see process, not just output.

## Architecture conventions

### Feature-Sliced Design (frontend)

```
src/
  app/        → routing, API routes, page composition
  widgets/    → large UI sections (header, hero, dashboards)
  features/   → business flows (bug bounty auth, collaboration form)
  entities/   → domain types, cards, static catalog data
  shared/     → design system, utils, config
```

**Rule for agents**: new UI goes in the lowest appropriate layer. Do not import `widgets/` from `entities/`.

### Domain-Driven Design (backend)

```
backend/app/
  {domain}/
    domain/         → entities, repository interfaces
    application/    → use cases
    infrastructure/ → SQLAlchemy repos
    presentation/   → FastAPI routers
```

## Cursor rules (`.cursor/rules/`)

| Rule | Purpose |
|------|---------|
| `hackplatform-repo-layout.mdc` | Single source tree, where frontend/backend live |
| `partner-vacancy-cards.mdc` | Partner vacancy card layout constraints |
| `profile-mobile-activity-glow.mdc` | Profile mobile visual spec |

These rules persist context across chat sessions so the agent does not recreate folder structures or break layout specs.

## Typical agent workflow

1. **PRD first** — product intent captured in `ai-agent/rules/prd-hackathon-platform.md`
2. **Scoped task** — one feature slice (e.g. “bug bounty leaderboard mobile table”)
3. **Read surrounding code** — match naming, imports, Tailwind patterns
4. **Implement + lint** — `npm run lint`, fix types
5. **No drive-by refactors** — minimal diff per task

## Prompt patterns that worked well

- “Add API route under `src/app/api/bug-bounty/` following existing admin auth pattern”
- “Extract shared season countdown logic to `bug-bounty-season-countdown.ts` without changing UI”
- “Fix mobile layout only in `profile-mobile-activity-glow.tsx`; do not touch desktop”

## What to review as a hiring manager

- **API design**: `src/app/api/bug-bounty/**` — auth, validation, Prisma
- **Complex UI state**: `src/features/bug-bounty/ui/bug-bounty-flow.tsx`
- **Admin tooling**: `src/features/bug-bounty-admin/ui/`
- **Cross-cutting lib**: `src/shared/lib/bug-bounty/**`
- **Agent discipline**: `.cursor/rules/` + this file

## Disclaimer

Company-specific integrations (OAuth, email, analytics) are stubbed or pointed at fictional domains in this demo export.
