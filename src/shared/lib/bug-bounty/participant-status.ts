import { prisma } from '@/shared/lib/db'
import {
  DEFAULT_BUG_BOUNTY_PRODUCT_SLUG,
  findActiveSeasonForProduct,
  findProductBySlug,
} from '@/shared/lib/bug-bounty/products'

/**
 * - `not_enrolled` — не нажимал «Уhourтвовать» / нет membership в продукте.
 * - `enrolled` — participant программы, сезон активен (можно слать баги).
 * - `no_active_season` — participant программы, сезон ещё не начался or уже завершён.
 */
export type BugBountyProgramEnrollment = 'not_enrolled' | 'enrolled' | 'no_active_season'

export type BugBountyParticipantStatus =
  | { registered: false }
  | {
      registered: true
      email: string
      displayName: string
      phone: string
      programEnrollment: BugBountyProgramEnrollment
    }

export async function getBugBountyParticipantStatus(
  participantKey: string,
  productSlug?: string | null,
): Promise<BugBountyParticipantStatus> {
  const participant = await prisma.bugBountyParticipant.findUnique({
    where: { participantKey },
    select: { email: true, displayName: true, phone: true, id: true },
  })

  if (!participant) {
    return { registered: false }
  }

  const slug =
    productSlug && productSlug.trim().length > 0
      ? productSlug.trim()
      : DEFAULT_BUG_BOUNTY_PRODUCT_SLUG

  let programEnrollment: BugBountyProgramEnrollment = 'not_enrolled'
  const product = await findProductBySlug(slug)
  if (!product) {
    programEnrollment = 'no_active_season'
  } else {
    const membership = await prisma.bugBountyMembership.findFirst({
      where: {
        participantId: participant.id,
        season: { productId: product.id },
      },
      select: { id: true },
    })
    if (!membership) {
      programEnrollment = 'not_enrolled'
    } else {
      const activeSeason = await findActiveSeasonForProduct(product.id)
      programEnrollment = activeSeason ? 'enrolled' : 'no_active_season'
    }
  }

  return {
    registered: true,
    email: participant.email,
    displayName: participant.displayName ?? '',
    phone: participant.phone,
    programEnrollment,
  }
}
