import type { Session } from 'next-auth'
import { prisma } from '@/lib/prisma'

/** Тот же поиск, что в GET /api/profile — id, затем email (с нормализацией). */
export async function resolveSessionUser(session: Session) {
  const sessionUserId =
    (session.user as { id?: string }).id || session.user?.email?.trim().toLowerCase()
  if (!sessionUserId && !session.user?.email) return null

  let dbUser = sessionUserId
    ? await prisma.user.findUnique({ where: { id: sessionUserId } })
    : null

  const rawEmail = session.user?.email?.trim()
  if (!dbUser && rawEmail) {
    dbUser = await prisma.user.findUnique({ where: { email: rawEmail } })
  }

  if (!dbUser && rawEmail) {
    dbUser = await prisma.user.findUnique({
      where: { email: rawEmail.toLowerCase() },
    })
  }

  return dbUser
}
