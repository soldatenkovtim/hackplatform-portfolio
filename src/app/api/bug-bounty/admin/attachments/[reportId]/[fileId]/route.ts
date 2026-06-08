import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import {
  resolveBugBountyModerationScope,
  scopeAllows,
} from '@/shared/lib/bug-bounty/admin-auth'
import { readBugBountyAttachment } from '@/shared/lib/bug-bounty/report-attachments'
import {
  findBugBountyAttachmentMetaInSources,
  isSafeBugBountyFileId,
} from '@/shared/lib/bug-bounty/report-attachments-constants'


export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type RouteCtx = { params: Promise<{ reportId: string; fileId: string }> }

export async function GET(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }

  const { reportId, fileId: rawFileId } = await ctx.params
  const fileId = decodeURIComponent(rawFileId)

  if (!reportId || !isSafeBugBountyFileId(fileId)) {
    return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 })
  }

  const report = await prisma.bugBountyReport.findUnique({
    where: { id: reportId },
    select: {
      attachments: true,
      productId: true,
      seasonId: true,
      threadMessages: { select: { attachments: true } },
    },
  })

  if (!report) {
    return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
  }

  if (
    !scopeAllows(resolved.scope, {
      productId: report.productId,
      seasonId: report.seasonId,
    })
  ) {
    return NextResponse.json({ error: 'Нет доступа' }, { status: 403 })
  }

  const meta = findBugBountyAttachmentMetaInSources(
    [report.attachments, ...report.threadMessages.map((m) => m.attachments)],
    fileId,
  )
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
      'Cache-Control': 'private, max-age=3600',
      'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(meta.name)}`,
    },
  })
}
