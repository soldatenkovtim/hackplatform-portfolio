/**
 * Prisma resolves SQLite paths from prisma/ — `file:./prisma/dev.db` becomes prisma/prisma/dev.db.
 * Run before `prisma migrate deploy` and keep DATABASE_URL in Coolify as file:./dev.db.
 */
const wrong = 'file:./prisma/dev.db'
if (process.env.DATABASE_URL?.trim() === wrong) {
  process.env.DATABASE_URL = 'file:./dev.db'
  console.warn(`[db] DATABASE_URL was "${wrong}"; using file:./dev.db (prisma/dev.db)`)
}
