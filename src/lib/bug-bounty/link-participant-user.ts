import { prisma } from '@/lib/prisma'

/**
 * Связывает участника BB с User по email; при отсутствии User создаёт с тем же passwordHash.
 * Вызывать после регистрации в BB и при миграции из miniapp.
 */
export async function linkBugBountyParticipantToUser(participantId: string): Promise<string> {
  const participant = await prisma.bugBountyParticipant.findUniqueOrThrow({
    where: { id: participantId },
    select: {
      id: true,
      email: true,
      displayName: true,
      phone: true,
      passwordHash: true,
      userId: true,
    },
  })

  if (participant.userId) {
    return participant.userId
  }

  const email = participant.email.trim().toLowerCase()
  const existing = await prisma.user.findUnique({ where: { email } })

  let userId: string

  if (existing) {
    userId = existing.id
    if (!existing.passwordHash && participant.passwordHash) {
      await prisma.user.update({
        where: { id: existing.id },
        data: { passwordHash: participant.passwordHash },
      })
    }
  } else {
    const created = await prisma.user.create({
      data: {
        email,
        name: participant.displayName,
        phone: participant.phone,
        passwordHash: participant.passwordHash,
        emailVerified: new Date(),
      },
    })
    userId = created.id
  }

  await prisma.bugBountyParticipant.update({
    where: { id: participant.id },
    data: { userId },
  })

  return userId
}
