/**
 * Создаёт таблицы заявок, если их нет (например, в образе только 5 старых migrations).
 * Безопасно при каждом старте: CREATE TABLE IF NOT EXISTS.
 */
import { PrismaClient } from '@prisma/client'
import './normalize-database-url.mjs'

const prisma = new PrismaClient()

const DDL = `
CREATE TABLE IF NOT EXISTS "PartnershipApplication" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "company" TEXT,
    "description" TEXT,
    "source" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS "VacancyApplication" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "vacancyId" TEXT NOT NULL,
    "vacancyTitle" TEXT NOT NULL,
    "sourceType" TEXT,
    "sourceId" TEXT,
    "sourceName" TEXT,
    "software" TEXT,
    "programs" TEXT,
    "experience" TEXT,
    "tenure" TEXT,
    "education" TEXT,
    "portfolioLink" TEXT,
    "coverLetter" TEXT,
    "resumeFileName" TEXT,
    "resumeMime" TEXT,
    "resumeContent" BLOB,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "PartnershipApplication_createdAt_idx" ON "PartnershipApplication"("createdAt");
CREATE INDEX IF NOT EXISTS "PartnershipApplication_email_idx" ON "PartnershipApplication"("email");
CREATE INDEX IF NOT EXISTS "VacancyApplication_createdAt_idx" ON "VacancyApplication"("createdAt");
CREATE INDEX IF NOT EXISTS "VacancyApplication_vacancyId_idx" ON "VacancyApplication"("vacancyId");
CREATE INDEX IF NOT EXISTS "VacancyApplication_email_idx" ON "VacancyApplication"("email");
`

try {
  const statements = DDL.split(';')
    .map((s) => s.trim())
    .filter(Boolean)
  for (const sql of statements) {
    await prisma.$executeRawUnsafe(sql)
  }
  console.log('[start] ensure-application-tables: ok')
} catch (err) {
  console.error('[start] ensure-application-tables failed:', err)
  process.exit(1)
} finally {
  await prisma.$disconnect()
}
