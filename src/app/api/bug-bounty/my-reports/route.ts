import { NextRequest, NextResponse } from 'next/server'
import {
  BugBountyReportStatus,
  BugBountyThreadAuthorKind,
} from '@/shared/lib/bug-bounty/prisma-enums'
import { prisma } from '@/shared/lib/db'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'
import { bugBountyParticipantStatusLabel } from '@/shared/lib/bug-bounty/report-status'
import { findProductBySlug } from '@/shared/lib/bug-bounty/products'


export const dynamic = 'force-dynamic'

/**
 * Репорты текущего участника. По умолчанию — все за все сезоны/продукты,
 * чтобы /bugbounty/leaderboard продолжал работать ровно так, как раньше.
 *
 * Если передан productSlug, отдаём только репорты в этом продукте — это нужно
 * страницам конкретного продукта, чтобы не путать пользователя репортами других продуктов.
 */
export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get('participantKey')?.trim() ?? ''
  if (!isParticipantKey(key)) {
    return NextResponse.json({ error: 'Некорректный ключ участника' }, { status: 400 })
  }

  const productSlugRaw = request.nextUrl.searchParams.get('productSlug')?.trim() ?? ''

  const participant = await prisma.bugBountyParticipant.findUnique({
    where: { participantKey: key },
    select: { id: true },
  })

  if (!participant) {
    return NextResponse.json({ error: 'Сначала пройдите регистрацию' }, { status: 403 })
  }

  let productId: string | undefined
  let productName: string | null = null
  if (productSlugRaw) {
    const product = await findProductBySlug(productSlugRaw)
    if (!product) {
      return NextResponse.json({ error: 'Неизвестный продукт' }, { status: 404 })
    }
    productId = product.id
    productName = product.name
  }

  const reports = await prisma.bugBountyReport.findMany({
    where: {
      participantId: participant.id,
      ...(productId ? { productId } : {}),
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      rejectionComment: true,
      createdAt: true,
      reviewedAt: true,
      threadMessages: {
        where: { authorKind: BugBountyThreadAuthorKind.ADMIN },
        take: 1,
        select: { id: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({
    productName,
    reports: reports.map((r) => {
      const hasAdminThreadMessage = r.threadMessages.length > 0
      const threadOpen =
        r.status !== BugBountyReportStatus.ACCEPTED && r.status !== BugBountyReportStatus.REJECTED
      return {
        id: r.id,
        title: r.title,
        description: r.description,
        status: r.status,
        statusLabel: bugBountyParticipantStatusLabel(r.status),
        hasAdminThreadMessage,
        threadOpen,
        rejectionComment:
          r.status === 'REJECTED' && r.rejectionComment?.trim()
            ? r.rejectionComment.trim()
            : null,
        createdAt: r.createdAt.toISOString(),
        reviewedAt: r.reviewedAt?.toISOString() ?? null,
      }
    }),
  })
}
