/**
 * На проде Prisma может не применить миграцию add_avatar_data_fields,
 * поэтому безопасно добавляем колонки avatarData и avatarMime при старте.
 */
import { PrismaClient } from '@prisma/client'
import './normalize-database-url.mjs'

const prisma = new PrismaClient()

async function getUserColumns() {
  const rows = await prisma.$queryRawUnsafe(`PRAGMA table_info("User");`)
  return Array.isArray(rows) ? rows.map((r) => r.name) : []
}

try {
  const cols = await getUserColumns()

  if (!cols.includes('avatarData')) {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "User" ADD COLUMN "avatarData" BLOB;`,
    )
    console.log('[start] ensure-user-avatar-columns: added avatarData')
  }

  if (!cols.includes('avatarMime')) {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "User" ADD COLUMN "avatarMime" TEXT;`,
    )
    console.log('[start] ensure-user-avatar-columns: added avatarMime')
  }

  if (cols.includes('avatarData') && cols.includes('avatarMime')) {
    console.log('[start] ensure-user-avatar-columns: columns already exist')
  }
} catch (err) {
  console.error('[start] ensure-user-avatar-columns failed:', err)
  process.exit(1)
} finally {
  await prisma.$disconnect()
}
