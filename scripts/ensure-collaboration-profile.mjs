/**
 * На проде Prisma может не применить миграцию collaborationProfile,
 * поэтому безопасно добавляем колонку при старте (как deactivatedAt / avatarData).
 */
import { PrismaClient } from '@prisma/client'
import './normalize-database-url.mjs'

const prisma = new PrismaClient()

async function userHasCollaborationProfileColumn() {
  const rows = await prisma.$queryRawUnsafe(`PRAGMA table_info("User");`)
  return Array.isArray(rows) && rows.some((r) => r.name === 'collaborationProfile')
}

try {
  if (await userHasCollaborationProfileColumn()) {
    console.log('[start] ensure-collaboration-profile: column already exists')
  } else {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "User" ADD COLUMN "collaborationProfile" TEXT;`,
    )
    console.log('[start] ensure-collaboration-profile: added collaborationProfile')
  }
} catch (err) {
  console.error('[start] ensure-collaboration-profile failed:', err)
  process.exit(1)
} finally {
  await prisma.$disconnect()
}
