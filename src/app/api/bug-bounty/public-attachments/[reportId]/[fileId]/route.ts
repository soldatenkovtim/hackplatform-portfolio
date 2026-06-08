import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import { readBugBountyAttachment } from '@/shared/lib/bug-bounty/report-attachments'
import {
  isSafeBugBountyFileId,
  parseBugBountyAttachmentsJson,
} from '@/shared/lib/bug-bounty/report-attachments-constants'
import { bugBountyLeaderboardScoredWhere } from '@/shared/lib/bug-bounty/report-status'


export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type RouteCtx = { params: Promise<{ reportId: string; fileId: string }> }

function isReasonableReportId(id: string): boolean {
  const t = id.trim()
  return t.length >= 10 && t.length <= 64 && /^[a-z0-9_-]+$/i.test(t)
}

/**
 * Публичная выдача вложения только для принятого (QA_ACCEPTED / ACCEPTED) репорта.
 * Без participantKey — почта и прочие данные участника не участвуют.
 */
export async function GET(_request: NextRequest, ctx: RouteCtx) {
  const { reportId: rawReportId, fileId: rawFileId } = await ctx.params
  const reportId = decodeURIComponent(rawReportId ?? '').trim()
  const fileId = decodeURIComponent(rawFileId ?? '').trim()

  if (!isReasonableReportId(reportId) || !isSafeBugBountyFileId(fileId)) {
    return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 })
  }

  const report = await prisma.bugBountyReport.findFirst({
    where: {
      id: reportId,
      ...bugBountyLeaderboardScoredWhere(),
    },
    select: { attachments: true },
  })

  if (!report) {
    return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
  }

  const list = parseBugBountyAttachmentsJson(report.attachments)
  const meta = list.find((a) => a.id === fileId)
  if (!meta) {
    return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
  }

  const payload = await readBugBountyAttachment(reportId, fileId)
  if (!payload) {
    return NextResponse.json({ error: 'Файл недоступен' }, { status: 404 })
  }

  return new NextResponse(new Uint8Array(payload.data), {
    status: 200,
    headers: {
      'Content-Type': payload.mime || meta.mime,
      'Cache-Control': 'public, max-age=300',
      'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(meta.name)}`,
    },
  })
}
