import { prisma } from '@/lib/prisma'

/** Активный хэш пароля: User, иначе BB-участник по email (как при входе). */
export async function getActivePasswordHash(
  userId: string,
  email?: string | null,
): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true, email: true },
  })

  if (user?.passwordHash) {
    return user.passwordHash
  }

  const emailNorm = (email ?? user?.email)?.trim().toLowerCase()
  if (!emailNorm) {
    return null
  }

  try {
    const participant = await prisma.bugBountyParticipant.findUnique({
      where: { email: emailNorm },
      select: { passwordHash: true },
    })
    return participant?.passwordHash ?? null
  } catch {
    return null
  }
}

/** Есть ли у пользователя пароль в БД (User или связанный BB-участник). */
export async function userHasPasswordInDb(userId: string, email?: string | null): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true, email: true },
  })

  if (user?.passwordHash) {
    return true
  }

  const emailNorm = (email ?? user?.email)?.trim().toLowerCase()
  if (!emailNorm) {
    return false
  }

  try {
    const participant = await prisma.bugBountyParticipant.findUnique({
      where: { email: emailNorm },
      select: { passwordHash: true, userId: true },
    })

    if (!participant?.passwordHash) {
      return false
    }

    if (user && !user.passwordHash) {
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: participant.passwordHash },
      })
    }

    return true
  } catch {
    return false
  }
}
