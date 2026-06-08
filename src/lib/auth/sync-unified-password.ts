import { prisma } from '@/lib/prisma'

/** Один пароль для User (NextAuth) и BugBountyParticipant. */
export async function syncUnifiedPasswordHashes(input: {
  userId: string
  participantId: string
  passwordHash: string
}): Promise<void> {
  await prisma.$transaction([
    prisma.user.update({
      where: { id: input.userId },
      data: { passwordHash: input.passwordHash },
    }),
    prisma.bugBountyParticipant.update({
      where: { id: input.participantId },
      data: { passwordHash: input.passwordHash },
    }),
  ])
}
