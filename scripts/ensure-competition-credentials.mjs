/**
 * Создаёт таблицы учётных данных соревнований (API-ключи / демо-аккаунты), если их нет.
 * Нужно, когда в образе нет соответствующей миграции (например, только старые migrations).
 * Безопасно при каждом старте: CREATE TABLE / INDEX IF NOT EXISTS.
 */
import { PrismaClient } from '@prisma/client'
import './normalize-database-url.mjs'

const prisma = new PrismaClient()

const DDL = `
CREATE TABLE IF NOT EXISTS "CompetitionCredential" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competitionId" TEXT NOT NULL,
    "apiKey" TEXT,
    "login" TEXT,
    "password" TEXT,
    "assignedTo" TEXT,
    "assignedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS "CompetitionCredentialWaitlist" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competitionId" TEXT NOT NULL,
    "userEmail" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "CompetitionCredential_competitionId_idx" ON "CompetitionCredential"("competitionId");
CREATE INDEX IF NOT EXISTS "CompetitionCredential_competitionId_assignedTo_idx" ON "CompetitionCredential"("competitionId", "assignedTo");
CREATE INDEX IF NOT EXISTS "CompetitionCredentialWaitlist_competitionId_idx" ON "CompetitionCredentialWaitlist"("competitionId");
CREATE UNIQUE INDEX IF NOT EXISTS "CompetitionCredentialWaitlist_competitionId_userEmail_key" ON "CompetitionCredentialWaitlist"("competitionId", "userEmail");
`

try {
  const statements = DDL.split(';')
    .map((s) => s.trim())
    .filter(Boolean)
  for (const sql of statements) {
    await prisma.$executeRawUnsafe(sql)
  }
  console.log('[start] ensure-competition-credentials: ok')
} catch (err) {
  console.error('[start] ensure-competition-credentials failed:', err)
  process.exit(1)
} finally {
  await prisma.$disconnect()
}
