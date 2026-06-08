import { PrismaClient } from '@prisma/client'

/** Prisma resolves SQLite paths from prisma/ — `file:./prisma/dev.db` → prisma/prisma/dev.db (wrong). */
function normalizeDatabaseUrl(): void {
  const url = process.env.DATABASE_URL?.trim()
  if (url === 'file:./prisma/dev.db') {
    process.env.DATABASE_URL = 'file:./dev.db'
  }
}

normalizeDatabaseUrl()

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
