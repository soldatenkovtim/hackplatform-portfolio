import { NextRequest, NextResponse } from 'next/server'
import {
  BugBountyReportStatus,
  BugBountyThreadAuthorKind,
} from '@/shared/lib/bug-bounty/prisma-enums'
import { prisma } from '@/shared/lib/db'
import { bugBountyParticipantStatusLabel } from '@/shared/lib/bug-bounty/report-status'
import { parseBugBountyAttachmentsJson } from '@/shared/lib/bug-bounty/report-attachments-constants'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'



export const dynamic = 'force-dynamic'
type RouteCtx = { params: Promise<{ reportId: string }> }

function isReasonableReportId(id: string): boolean {
  const t = id.trim()
  return t.length >= 10 && t.length <= 64 && /^[a-z0-9_-]+$/i.test(t)
}

export async function GET(request: NextRequest, ctx: RouteCtx) {
  const key = request.nextUrl.searchParams.get('participantKey')?.trim() ?? ''
  if (!isParticipantKey(key)) {
    return NextResponse.json({ error: 'Некорректный ключ участника' }, { status: 400 })
  }

  const { reportId: rawId } = await ctx.params
  const reportId = decodeURIComponent(rawId ?? '').trim()
  if (!isReasonableReportId(reportId)) {
    return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 })
  }

  const participant = await prisma.bugBountyParticipant.findUnique({
    where: { participantKey: key },
    select: { id: true },
  })

  if (!participant) {
    return NextResponse.json({ error: 'Сначала пройдите регистрацию' }, { status: 403 })
  }

  const report = await prisma.bugBountyReport.findFirst({
    where: { id: reportId, participantId: participant.id },
    select: {
      id: true,
      title: true,
      description: true,
      questionnaire: true,
      status: true,
      awaitingReplyFromStatus: true,
      rejectionComment: true,
      createdAt: true,
      reviewedAt: true,
      attachments: true,
      threadMessages: {
        where: { authorKind: BugBountyThreadAuthorKind.ADMIN },
        take: 1,
        select: { id: true },
      },
    },
  })

  if (!report) {
    return NextResponse.json({ error: 'Репорт не найден' }, { status: 404 })
  }

  const attachments = parseBugBountyAttachmentsJson(report.attachments)

  const threadOpen =
    report.status !== BugBountyReportStatus.ACCEPTED &&
    report.status !== BugBountyReportStatus.REJECTED
  const hasAdminThreadMessage = report.threadMessages.length > 0

  return NextResponse.json({
    report: {
      id: report.id,
      title: report.title,
      description: report.description,
      questionnaire: report.questionnaire,
      status: report.status,
      statusLabel: bugBountyParticipantStatusLabel(report.status),
      awaitingReplyFromStatus: report.awaitingReplyFromStatus,
      threadOpen,
      hasAdminThreadMessage,
      rejectionComment:
        report.status === 'REJECTED' && report.rejectionComment?.trim()
          ? report.rejectionComment.trim()
          : null,
      createdAt: report.createdAt.toISOString(),
      reviewedAt: report.reviewedAt?.toISOString() ?? null,
      attachments: attachments.map((a) => ({
        id: a.id,
        mime: a.mime,
        kind: a.kind,
        name: a.name,
      })),
    },
  })
}
