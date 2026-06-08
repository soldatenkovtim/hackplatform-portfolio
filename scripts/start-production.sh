#!/bin/sh
# Production entry: migrate SQLite, then Next.js. Coolify: set Start Command to `npm start`.
set -e

cd "${APP_ROOT:-/app}"

node scripts/normalize-database-url.mjs

echo "[start] DATABASE_URL=${DATABASE_URL:-<not set>}"
echo "[start] prisma migrate deploy..."
npx prisma migrate deploy
node scripts/ensure-application-tables.mjs
node scripts/ensure-competition-credentials.mjs
node scripts/ensure-user-deactivated-at.mjs
node scripts/ensure-user-avatar-columns.mjs
node scripts/ensure-bug-bounty-displayname-nullable.mjs
node scripts/ensure-collaboration-profile.mjs

# Перенос рантайм-данных админки на постоянный том (одноразово, если том ещё пуст).
node scripts/migrate-data-dir.mjs

echo "[start] next start..."
exec next start
