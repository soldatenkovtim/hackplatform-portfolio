import { NextRequest, NextResponse } from 'next/server'
import { BugBountyModerationActorKind } from '@/shared/lib/bug-bounty/prisma-enums'
import { prisma } from '@/shared/lib/db'
import {
  resolveBugBountyModerationScope,
  scopeAllows,
} from '@/shared/lib/bug-bounty/admin-auth'
import { parseBugBountyAttachmentsJson } from '@/shared/lib/bug-bounty/report-attachments-constants'
import {
  appendAdminBugBountyThreadMessage,
  listBugBountyThreadMessages,
  parseBugBountyThreadBody,
} from '@/shared/lib/bug-bounty/report-thread-server'


export const dynamic = 'force-dynamic'
type RouteCtx = { params: Promise<{ id: string }> }

function isReasonableReportId(id: string): boolean {
  const t = id.trim()
  return t.length >= 10 && t.length <= 64 && /^[a-z0-9_-]+$/i.test(t)
}

export async function GET(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }

  const { id: rawId } = await ctx.params
  const id = decodeURIComponent(rawId ?? '').trim()
  if (!isReasonableReportId(id)) {
    return NextResponse.json({ error: 'Некорректный id' }, { status: 400 })
  }

  const report = await prisma.bugBountyReport.findUnique({
    where: { id },
    select: { productId: true, seasonId: true },
  })
  if (!report) {
    return NextResponse.json({ error: 'Репорт не найден' }, { status: 404 })
  }
  if (
    !scopeAllows(resolved.scope, {
      productId: report.productId,
      seasonId: report.seasonId,
    })
  ) {
    return NextResponse.json({ error: 'Нет доступа к репорту' }, { status: 403 })
  }

  const rows = await listBugBountyThreadMessages(id)
  return NextResponse.json({
    messages: rows.map((m) => ({
      id: m.id,
      authorKind: m.authorKind,
      body: m.body,
      attachments: parseBugBountyAttachmentsJson(m.attachments),
      createdAt: m.createdAt.toISOString(),
      adminLogin: m.actorAdminLoginSnapshot,
    })),
  })
}

export async function POST(request: NextRequest, ctx: RouteCtx) {
  const resolved = await resolveBugBountyModerationScope(request)
  if (!resolved.ok) {
    return NextResponse.json(resolved.body, { status: resolved.status })
  }

  const { id: rawId } = await ctx.params
  const id = decodeURIComponent(rawId ?? '').trim()
  if (!isReasonableReportId(id)) {
    return NextResponse.json({ error: 'Некорректный id' }, { status: 400 })
  }

  const report = await prisma.bugBountyReport.findUnique({
    where: { id },
    select: { productId: true, seasonId: true },
  })
  if (!report) {
    return NextResponse.json({ error: 'Репорт не найден' }, { status: 404 })
  }
  if (
    !scopeAllows(resolved.scope, {
      productId: report.productId,
      seasonId: report.seasonId,
    })
  ) {
    return NextResponse.json({ error: 'Нет доступа к репорту' }, { status: 403 })
  }

  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json({ error: 'Ожидается JSON' }, { status: 400 })
  }

  const parsed = parseBugBountyThreadBody(json)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  const adminId = resolved.adminId
  const actorKind =
    adminId == null ? BugBountyModerationActorKind.ROOT : BugBountyModerationActorKind.ACCOUNT

  const result = await appendAdminBugBountyThreadMessage({
    reportId: id,
    text: parsed.text,
    adminId,
    actorKind,
  })
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }

  return NextResponse.json({ success: true })
}
