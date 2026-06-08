import { NextRequest, NextResponse } from 'next/server'
import {
  BugBountyModerationActorKind,
  BugBountyReportStatus,
} from '@/shared/lib/bug-bounty/prisma-enums'
import { prisma } from '@/shared/lib/db'
import {
  resolveBugBountyModerationScope,
  scopeAllows,
} from '@/shared/lib/bug-bounty/admin-auth'
import { isBugBountyReportStatus } from '@/shared/lib/bug-bounty/report-status'
import {
  isAllowedBugBountyReportStatusTransition,
  isAllowedBugBountyReportStatusTransitionFromAwaiting,
} from '@/shared/lib/bug-bounty/report-status-transitions'


export const dynamic = 'force-dynamic'
const MAX_REJECTION_COMMENT = 2000

type Body = {
  status?: string
  rejectionComment?: string | null
}

/**
 * Смена статуса репорта (модерация). Доступ ограничивается scope админ-сессии:
 * сезонный админ может править только репорты своего сезона, продуктовый — своего продукта,
 * root — любые.
 */
export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }

  const { id } = await ctx.params
  if (!id?.trim()) {
    return NextResponse.json({ error: 'Некорректный id' }, { status: 400 })
  }

  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const nextStatus = body.status?.trim().toUpperCase()
  if (!nextStatus || !isBugBountyReportStatus(nextStatus)) {
    return NextResponse.json(
      {
        error:
          'Укажите status: PENDING, QA_ACCEPTED, ACCEPTED, REJECTED или AWAITING_RESPONSE',
      },
      { status: 400 },
    )
  }

  const status = nextStatus as BugBountyReportStatus

  const current = await prisma.bugBountyReport.findUnique({
    where: { id },
    select: { status: true, productId: true, seasonId: true, awaitingReplyFromStatus: true },
  })
  if (!current) {
    return NextResponse.json({ error: 'Репорт не найден' }, { status: 404 })
  }

  if (
    !scopeAllows(resolved.scope, {
      productId: current.productId,
      seasonId: current.seasonId,
    })
  ) {
    return NextResponse.json({ error: 'Нет доступа к репорту' }, { status: 403 })
  }

  const transitionOk =
    current.status === BugBountyReportStatus.AWAITING_RESPONSE
      ? isAllowedBugBountyReportStatusTransitionFromAwaiting(
          status,
          current.awaitingReplyFromStatus as BugBountyReportStatus | null,
        )
      : isAllowedBugBountyReportStatusTransition(
          current.status as BugBountyReportStatus,
          status,
        )

  if (!transitionOk) {
    return NextResponse.json(
      { error: 'Недопустимый переход статуса для этого репорта' },
      { status: 400 },
    )
  }

  if (current.status === status) {
    const unchanged = await prisma.bugBountyReport.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        reviewedAt: true,
        rejectionComment: true,
      },
    })
    return NextResponse.json({
      success: true,
      id: unchanged!.id,
      status: unchanged!.status,
      reviewedAt: unchanged!.reviewedAt?.toISOString() ?? null,
      rejectionComment: unchanged!.rejectionComment,
    })
  }

  const reviewedAt =
    status === BugBountyReportStatus.PENDING ? null : new Date()

  let rejectionComment: string | null = null
  if (status === BugBountyReportStatus.REJECTED) {
    const raw = body.rejectionComment
    if (raw === undefined || raw === null) {
      rejectionComment = null
    } else if (typeof raw === 'string') {
      const t = raw.trim()
      if (t.length > MAX_REJECTION_COMMENT) {
        return NextResponse.json(
          { error: `Комментарий не длиннее ${MAX_REJECTION_COMMENT} символов` },
          { status: 400 },
        )
      }
      rejectionComment = t.length > 0 ? t : null
    } else {
      return NextResponse.json({ error: 'Некорректный rejectionComment' }, { status: 400 })
    }
  }

  const adminId = resolved.adminId
  const actorKind =
    adminId == null
      ? BugBountyModerationActorKind.ROOT
      : BugBountyModerationActorKind.ACCOUNT

  const updated = await prisma.$transaction(async (tx) => {
    let actorLoginSnapshot: string | null = null
    let actorScopeKindSnapshot: string | null = null
    if (adminId) {
      const acc = await tx.bugBountyAdminAccount.findUnique({
        where: { id: adminId },
        select: { login: true, scopeKind: true },
      })
      actorLoginSnapshot = acc?.login ?? null
      actorScopeKindSnapshot = acc?.scopeKind ?? null
    }

    const row = await tx.bugBountyReport.update({
      where: { id },
      data: {
        status,
        reviewedAt,
        awaitingReplyFromStatus: null,
        rejectionComment:
          status === BugBountyReportStatus.REJECTED ? rejectionComment : null,
      },
      select: {
        id: true,
        status: true,
        reviewedAt: true,
        rejectionComment: true,
      },
    })

    await tx.bugBountyReportModerationLog.create({
      data: {
        reportId: id,
        fromStatus: current.status,
        toStatus: status,
        actorKind,
        actorAdminAccountId: adminId,
        actorLoginSnapshot,
        actorScopeKindSnapshot,
        rejectionComment:
          status === BugBountyReportStatus.REJECTED ? rejectionComment : null,
      },
    })

    return row
  })
  return NextResponse.json({
    success: true,
    id: updated.id,
    status: updated.status,
    reviewedAt: updated.reviewedAt?.toISOString() ?? null,
    rejectionComment: updated.rejectionComment,
  })
}
