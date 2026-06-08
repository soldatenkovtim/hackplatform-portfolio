import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { BugBountyReportStatus } from '@/shared/lib/bug-bounty/prisma-enums'
import { prisma } from '@/shared/lib/db'
import {
  reportScopeWhere,
  resolveBugBountyModerationScope,
  scopeAllows,
} from '@/shared/lib/bug-bounty/admin-auth'
import { isBugBountyReportStatus } from '@/shared/lib/bug-bounty/report-status'
import { parseBugBountyAttachmentsJson } from '@/shared/lib/bug-bounty/report-attachments-constants'


export const dynamic = 'force-dynamic'

/**
 * Список репортов для модерации, ограниченный текущим scope админ-сессии.
 * GET /api/bug-bounty/admin/reports?status=...&limit=...&productId=...&seasonId=...
 *
 * - root: видит всё; productId/seasonId из query — необязательные фильтры.
 * - product: жёстко зашит productId; seasonId из query — допустим фильтр внутри своего продукта.
 * - season: жёстко зашиты productId+seasonId; query-параметры игнорируются.
 */
export async function GET(request: NextRequest) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }
  const scope = resolved.scope

  const statusParam = request.nextUrl.searchParams.get('status')?.trim().toUpperCase() ?? 'ALL'
  const limitRaw = request.nextUrl.searchParams.get('limit')
  const limit = Math.min(500, Math.max(1, Number.parseInt(limitRaw ?? '100', 10) || 100))
  const productIdQ = request.nextUrl.searchParams.get('productId')?.trim() || undefined
  const seasonIdQ = request.nextUrl.searchParams.get('seasonId')?.trim() || undefined

  const where: Prisma.BugBountyReportWhereInput = { ...reportScopeWhere(scope) }

  if (statusParam !== 'ALL' && isBugBountyReportStatus(statusParam)) {
    where.status = statusParam as BugBountyReportStatus
  }

  if (productIdQ) {
    if (!scopeAllows(scope, { productId: productIdQ })) {
      return NextResponse.json({ error: 'Нет доступа к продукту' }, { status: 403 })
    }
    where.productId = productIdQ
  }
  if (seasonIdQ) {
    // Сезонный scope не должен переопределяться, и нужно убедиться, что сезон в рамках доступного продукта.
    if (scope.kind === 'season' && seasonIdQ !== scope.seasonId) {
      return NextResponse.json({ error: 'Нет доступа к сезону' }, { status: 403 })
    }
    if (scope.kind === 'product') {
      const season = await prisma.bugBountySeason.findUnique({
        where: { id: seasonIdQ },
        select: { productId: true },
      })
      if (!season || season.productId !== scope.productId) {
        return NextResponse.json({ error: 'Нет доступа к сезону' }, { status: 403 })
      }
    }
    where.seasonId = seasonIdQ
  }

  const reports = await prisma.bugBountyReport.findMany({
    where,
    select: {
      id: true,
      title: true,
      description: true,
      questionnaire: true,
      attachments: true,
      status: true,
      awaitingReplyFromStatus: true,
      rejectionComment: true,
      createdAt: true,
      reviewedAt: true,
      productId: true,
      seasonId: true,
      product: { select: { slug: true, name: true } },
      season: { select: { slug: true, name: true } },
      participant: {
        select: {
          displayName: true,
          email: true,
          phone: true,
          participantKey: true,
        },
      },
      moderationLogs: {
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          fromStatus: true,
          toStatus: true,
          actorKind: true,
          actorLoginSnapshot: true,
          actorScopeKindSnapshot: true,
          rejectionComment: true,
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
    take: limit,
  })

  return NextResponse.json({
    reports: reports.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      questionnaire: r.questionnaire,
      attachments: parseBugBountyAttachmentsJson(r.attachments).map((a) => ({
        id: a.id,
        mime: a.mime,
        kind: a.kind,
        name: a.name,
        url: `/api/bug-bounty/admin/attachments/${r.id}/${a.id}`,
      })),
      rejectionComment: r.rejectionComment,
      status: r.status,
      awaitingReplyFromStatus: r.awaitingReplyFromStatus,
      createdAt: r.createdAt.toISOString(),
      reviewedAt: r.reviewedAt?.toISOString() ?? null,
      productId: r.productId,
      seasonId: r.seasonId,
      productSlug: r.product.slug,
      productName: r.product.name,
      seasonSlug: r.season.slug,
      seasonName: r.season.name,
      participant: r.participant,
      moderationLogs: r.moderationLogs.map((e) => ({
        id: e.id,
        fromStatus: e.fromStatus,
        toStatus: e.toStatus,
        actorKind: e.actorKind,
        actorLogin: e.actorLoginSnapshot,
        actorScopeKind: e.actorScopeKindSnapshot,
        rejectionComment: e.rejectionComment,
        createdAt: e.createdAt.toISOString(),
      })),
    })),
  })
}
