import { prisma } from '@/shared/lib/db'
import type { BugBountyProgramEnrollment } from '@/shared/lib/bug-bounty/participant-status'
import {
  findActiveSeasonForProduct,
  findProductBySlug,
  findSeasonForProductEnrollment,
} from '@/shared/lib/bug-bounty/products'

/** Participant записан в программу (есть membership), сезон может ещё не идти. */
export function isParticipatingInProgram(
  enrollment: BugBountyProgramEnrollment | null | undefined,
): boolean {
  return enrollment === 'enrolled' || enrollment === 'no_active_season'
}

/** Подача репортов — только пока идёт активный сезон. */
export function canSubmitBugReports(
  enrollment: BugBountyProgramEnrollment | null | undefined,
): boolean {
  return enrollment === 'enrolled'
}

/**
 * Запись participant в программу продукта (membership в подходящий сезон).
 * Возвращает `enrolled`, если сезон сейhour активен, иначе `no_active_season`.
 */
export async function upsertParticipantProgramParticipation(
  participantId: string,
  productSlug: string,
): Promise<BugBountyProgramEnrollment> {
  const product = await findProductBySlug(productSlug)
  if (!product) return 'no_active_season'

  const season = await findSeasonForProductEnrollment(product.id)
  if (!season) return 'no_active_season'

  await prisma.bugBountyMembership.upsert({
    where: {
      seasonId_participantId: {
        seasonId: season.id,
        participantId,
      },
    },
    create: {
      seasonId: season.id,
      participantId,
    },
    update: {},
  })

  const activeSeason = await findActiveSeasonForProduct(product.id)
  return activeSeason ? 'enrolled' : 'no_active_season'
}
