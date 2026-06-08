# HackPlatform

**Portfolio demo** of a full-stack data science & ML competition platform with bug bounty programs, partner dashboards, courses, and community features.

> This repository is a **sanitized, fictional demo** (`HackPlatform`) created for portfolio review. It is **not** connected to any production employer codebase. All company names, domains, and legal texts are placeholders.

## What this demonstrates

- **Product engineering**: hackathons, leaderboards, submissions, partner portals, bug bounty lifecycle
- **Frontend**: Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, Feature-Sliced Design (`app/`, `widgets/`, `features/`, `entities/`, `shared/`)
- **Backend**: FastAPI, SQLAlchemy, Alembic, DDD layering (`backend/app/`)
- **Data**: Prisma + PostgreSQL/SQLite, migrations, seed scripts
- **Auth**: NextAuth (OAuth, credentials, role-based admin/partner flows)
- **AI-assisted development**: see [CONTRIBUTING-AI.md](./CONTRIBUTING-AI.md) and `.cursor/rules/`

## Tech stack

| Layer | Stack |
|-------|--------|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind |
| Backend | FastAPI, SQLAlchemy, Alembic |
| Database | PostgreSQL (prod) / SQLite (local demo) |
| Auth | NextAuth.js |
| Jobs | Celery + Redis (backend) |

## Project structure

```
src/
├── app/           # Next.js routes & API handlers
├── widgets/       # Composite UI blocks (header, hero, dashboards)
├── features/      # User flows (bug bounty, collaboration form, admin)
├── entities/      # Domain models & cards (competition, partner, tool)
└── shared/        # UI kit, lib, config

backend/
└── app/           # FastAPI — users, community, DDD use cases

prisma/            # Schema & migrations
scripts/           # DB seeds, image optimization, portfolio export
.cursor/rules/     # Cursor agent conventions used during development
```

## Local setup

### Prerequisites

- Node.js 20+
- npm
- Optional: Python 3.11+ for backend, Docker for PostgreSQL

### Frontend

```bash
npm install
cp .env.example .env.local   # fill with your own demo keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Backend (optional)

```bash
cd backend
cp .env.example .env
pip install -e .
./run.sh
```

### Database

```bash
npm run db:migrate:deploy
npm run db:seed-bug-bounty
```

## Demo accounts

Seeded credentials use fictional emails (`admin@example.com`, `partner@example.com`). OAuth providers require your own client IDs in `.env.local`.

## Sanitization notes

This export intentionally:

- Replaces real company domains with `demo.hackplatform.dev`
- Removes personal emails and internal runbooks
- Uses English UI copy and demo legal placeholders
- Excludes `.env`, databases, uploads, and git history from the source project

## License

Demo portfolio code — contact the author for usage terms.
