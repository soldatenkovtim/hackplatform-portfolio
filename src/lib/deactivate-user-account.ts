import { prisma } from '@/lib/prisma'

/**
 * Мягкое удаление: вход заблокирован, email и телефон остаются в БД для рассылок.
 */
export async function deactivateUserAccount(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true },
  })

  if (!user) {
    throw new Error('USER_NOT_FOUND')
  }

  const now = new Date()

  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId } }),
    prisma.user.update({
      where: { id: userId },
      data: {
        deactivatedAt: now,
        passwordHash: null,
        twoFactorEnabled: false,
        twoFactorSecret: null,
        autoLoginToken: null,
        autoLoginTokenExpires: null,
        username: null,
      },
    }),
  ])

  try {
    await prisma.bugBountyParticipant.updateMany({
      where: { OR: [{ userId }, { email: user.email }] },
      data: { passwordHash: null },
    })
  } catch (error) {
    console.warn('deactivateUserAccount: bug bounty participant update skipped', error)
  }
}

export function isUserDeactivated(user: { deactivatedAt?: Date | null }): boolean {
  return user.deactivatedAt != null
}
