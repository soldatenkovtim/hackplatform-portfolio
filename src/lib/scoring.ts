import { prisma } from '@/lib/prisma'

/** Max solution archive size stored in DB (bytes). */
export const MAX_SUBMISSION_FILE_BYTES = 25 * 1024 * 1024

export function getPeriodStart(period: 'week' | 'month' | 'year' | 'all'): Date | null {
  const now = Date.now()
  if (period === 'week') return new Date(now - 7 * 24 * 60 * 60 * 1000)
  if (period === 'month') return new Date(now - 30 * 24 * 60 * 60 * 1000)
  if (period === 'year') return new Date(now - 365 * 24 * 60 * 60 * 1000)
  return null
}

/** Sum of evaluated submission scores (0–10 each); persists on User.score for all-time. */
export async function recalculateUserScoreFromSubmissions(userId: string): Promise<number> {
  const agg = await prisma.submission.aggregate({
    where: { userId, status: 'evaluated', score: { not: null } },
    _sum: { score: true },
  })
  const total = agg._sum.score ?? 0
  await prisma.user.update({
    where: { id: userId },
    data: { score: total },
  })
  return total
}

export async function userScoreInPeriod(
  userId: string,
  period: 'week' | 'month' | 'year' | 'all'
): Promise<number> {
  const start = getPeriodStart(period)
  const agg = await prisma.submission.aggregate({
    where: {
      userId,
      status: 'evaluated',
      score: { not: null },
      ...(start ? { evaluatedAt: { gte: start } } : {}),
    },
    _sum: { score: true },
  })
  return agg._sum.score ?? 0
}
