/**
 * На проде в образе иногда только 5 старых migrations — Prisma пишет «No pending»,
 * но колонки deactivatedAt в User нет. Добавляем безопасно при старте.
 */
import { PrismaClient } from '@prisma/client'
import './normalize-database-url.mjs'

const prisma = new PrismaClient()

async function userHasDeactivatedAtColumn() {
  const rows = await prisma.$queryRawUnsafe(
    `PRAGMA table_info("User");`,
  )
  return Array.isArray(rows) && rows.some((r) => r.name === 'deactivatedAt')
}

try {
  if (await userHasDeactivatedAtColumn()) {
    console.log('[start] ensure-user-deactivated-at: column already exists')
  } else {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "User" ADD COLUMN "deactivatedAt" DATETIME;`,
    )
    console.log('[start] ensure-user-deactivated-at: added deactivatedAt')
  }
} catch (err) {
  console.error('[start] ensure-user-deactivated-at failed:', err)
  process.exit(1)
} finally {
  await prisma.$disconnect()
}
