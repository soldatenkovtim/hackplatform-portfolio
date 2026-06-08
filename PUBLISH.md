# Publishing this portfolio repo

This folder is **outside** the private `algoaccel` repository. Nothing here affects your old team’s repo.

## 1. Review locally (optional)

```bash
cd ~/Desktop/hackplatform-portfolio
npm install
cp .env.example .env.local
# Add demo NEXTAUTH_SECRET, DATABASE_URL=file:./prisma/dev.db
npm run dev
```

## 2. Create a new GitHub repository

On GitHub: **New repository** → name e.g. `hackplatform` → **Public** → do **not** add README (we already have one).

## 3. Initialize git here (first time only)

```bash
cd ~/Desktop/hackplatform-portfolio
git init
git add .
git commit -m "Initial portfolio export: HackPlatform demo"
git branch -M main
git remote add origin git@github.com:YOUR_USERNAME/hackplatform.git
git push -u origin main
```

Use HTTPS if you prefer:

```bash
git remote add origin https://github.com/YOUR_USERNAME/hackplatform.git
```

## 4. What reviewers should look at

| Area | Path |
|------|------|
| Architecture overview | `README.md`, `CONTRIBUTING-AI.md` |
| Cursor workflow | `.cursor/rules/` |
| Bug bounty flow | `src/features/bug-bounty/ui/` |
| API layer | `src/app/api/bug-bounty/` |
| FSD structure | `src/widgets/`, `src/entities/` |
| Backend DDD | `backend/app/` |

## 5. Sanitization checklist (already applied)

- [x] No `.git` history from private repo
- [x] No `.env` / database files
- [x] Fictional domains (`demo.hackplatform.dev`)
- [x] No real employee emails
- [x] Demo legal placeholders
- [x] Rebrand: HackPlatform / Acme Capital / StrategyLab

## 6. Remaining Russian text

Some internal data files still contain Cyrillic (e.g. country names in `validation.ts`, profanity word lists, MOEX dataset labels). User-facing marketing pages, navigation, legal stubs, and hero sections are in English. Mention this honestly if asked in an interview.

## 7. Do NOT

- Add `origin` pointing to the private repo
- Copy `.env` from production
- Push without re-scanning for secrets: `grep -r "finam.ru\|@corp\." .`
