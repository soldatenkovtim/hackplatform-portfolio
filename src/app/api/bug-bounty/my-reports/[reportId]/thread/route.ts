import { randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import {
  appendParticipantBugBountyThreadMessage,
  BUG_BOUNTY_THREAD_MAX_BODY,
  listBugBountyThreadMessages,
  MAX_BUG_BOUNTY_THREAD_ATTACHMENTS,
  parseParticipantThreadPostJson,
} from '@/shared/lib/bug-bounty/report-thread-server'
import {
  classifyAttachmentKind,
  finalizeBugBountyChunkedUpload,
  isAllowedBugBountyMime,
  isSafeBugBountyUploadId,
  maxBytesForMime,
  parseBugBountyAttachmentsJson,
  removeBugBountyAttachmentMetasForReport,
  writeBugBountyAttachment,
  type BugBountyAttachmentMeta,
} from '@/shared/lib/bug-bounty/report-attachments'
import { isFormDataBlobLike, sniffAttachmentMime } from '@/shared/lib/bug-bounty/sniff-attachment-mime'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'


export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type RouteCtx = { params: Promise<{ reportId: string }> }

function isReasonableReportId(id: string): boolean {
  const t = id.trim()
  return t.length >= 10 && t.length <= 64 && /^[a-z0-9_-]+$/i.test(t)
}

function fileNameFromBlob(b: Blob & { name?: string }): string {
  const n = typeof b.name === 'string' ? b.name : 'attachment'
  return n.replace(/[/\\]/g, '_').slice(0, 200)
}

function mapThreadUploadError(msg: string): { error: string; status: number } | null {
  if (msg === 'BAD_FILE_TYPE') {
    return { error: 'Допустимы фото (JPEG, PNG, WebP, GIF) и видео (MP4, WebM, MOV)', status: 400 }
  }
  if (msg === 'FILE_TOO_LARGE') {
    return { error: 'Файл слишком большой: до 12 МБ для фото, до 45 МБ для видео', status: 400 }
  }
  if (msg === 'UPLOAD_NOT_FOUND' || msg === 'UPLOAD_INCOMPLETE' || msg === 'UPLOAD_CORRUPTED') {
    return { error: 'Загрузка не завершилась, попробуйте ещё раз', status: 400 }
  }
  if (msg === 'UPLOAD_RACE') {
    return { error: 'Двойная отправка, попробуйте ещё раз', status: 409 }
  }
  if (msg === 'BAD_UPLOAD_ID') {
    return { error: 'Некорректный uploadId', status: 400 }
  }
  return null
}

export async function GET(request: NextRequest, ctx: RouteCtx) {
  try {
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
      select: { id: true, status: true },
    })
    if (!report) {
      return NextResponse.json({ error: 'Репорт не найден' }, { status: 404 })
    }

    const rows = await listBugBountyThreadMessages(reportId)
    const payload = {
      reportStatus: String(report.status),
      messages: rows.map((m) => ({
        id: m.id,
        authorKind: String(m.authorKind),
        body: m.body,
        attachments: parseBugBountyAttachmentsJson(m.attachments),
        createdAt: m.createdAt.toISOString(),
        adminLogin: m.actorAdminLoginSnapshot ?? null,
      })),
    }
    return NextResponse.json(payload, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e) {
    console.error('[bug-bounty/my-reports/thread GET]', e)
    return NextResponse.json(
      {
        error:
          'Не удалось загрузить чат. Частая причина — на сервере не применена миграция БД (поле attachments у сообщений треда). Выполните: npx prisma migrate deploy',
        messages: [],
        reportStatus: null,
      },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}

export async function POST(request: NextRequest, ctx: RouteCtx) {
  try {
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

  const ownsReport = await prisma.bugBountyReport.findFirst({
    where: { id: reportId, participantId: participant.id },
    select: { id: true },
  })
  if (!ownsReport) {
    return NextResponse.json({ error: 'Репорт не найден' }, { status: 404 })
  }

  const contentType = request.headers.get('content-type') ?? ''

  let bodyText = ''
  let fileParts: (Blob & { name?: string })[] = []
  let uploadIds: string[] = []

  if (contentType.includes('multipart/form-data')) {
    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return NextResponse.json({ error: 'Некорректные данные формы' }, { status: 400 })
    }
    bodyText = String(form.get('body') ?? '').trim()
    const rawFiles = form.getAll('files')
    fileParts = rawFiles.filter(isFormDataBlobLike) as (Blob & { name?: string })[]
    uploadIds = form
      .getAll('uploadIds')
      .map((v) => (typeof v === 'string' ? v.trim() : ''))
      .filter((v) => v.length > 0)
      .filter(isSafeBugBountyUploadId)
    if (fileParts.length + uploadIds.length > MAX_BUG_BOUNTY_THREAD_ATTACHMENTS) {
      return NextResponse.json(
        { error: `Не больше ${MAX_BUG_BOUNTY_THREAD_ATTACHMENTS} файлов` },
        { status: 400 },
      )
    }
    if (!bodyText && fileParts.length === 0 && uploadIds.length === 0) {
      return NextResponse.json({ error: 'Пустое сообщение' }, { status: 400 })
    }
    if (bodyText.length > BUG_BOUNTY_THREAD_MAX_BODY) {
      return NextResponse.json(
        { error: `Не длиннее ${BUG_BOUNTY_THREAD_MAX_BODY} символов` },
        { status: 400 },
      )
    }
  } else {
    let json: unknown
    try {
      json = await request.json()
    } catch {
      return NextResponse.json({ error: 'Ожидается JSON или multipart/form-data' }, { status: 400 })
    }
    const parsed = parseParticipantThreadPostJson(json)
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 })
    }
    bodyText = parsed.bodyText
    uploadIds = parsed.uploadIds
  }

  const metas: BugBountyAttachmentMeta[] = []

  try {
    for (const file of fileParts) {
      if (metas.length >= MAX_BUG_BOUNTY_THREAD_ATTACHMENTS) break
      const buf = Buffer.from(await file.arrayBuffer())
      let mime = (file.type || '').trim().toLowerCase()
      if (!isAllowedBugBountyMime(mime)) {
        const sniffed = sniffAttachmentMime(buf.subarray(0, Math.min(buf.length, 64)))
        if (sniffed) mime = sniffed
      }
      if (!isAllowedBugBountyMime(mime)) {
        throw new Error('BAD_FILE_TYPE')
      }
      const kind = classifyAttachmentKind(mime)
      if (!kind) {
        throw new Error('BAD_FILE_TYPE')
      }
      const maxB = maxBytesForMime(mime)
      if (buf.length > maxB) {
        throw new Error('FILE_TOO_LARGE')
      }
      const fileId = randomUUID()
      const name = fileNameFromBlob(file)
      await writeBugBountyAttachment(reportId, fileId, mime, buf)
      metas.push({ id: fileId, mime, kind, name })
    }

    for (const uploadId of uploadIds) {
      if (metas.length >= MAX_BUG_BOUNTY_THREAD_ATTACHMENTS) break
      const meta = await finalizeBugBountyChunkedUpload(participant.id, reportId, uploadId)
      metas.push(meta)
    }
  } catch (e) {
    await removeBugBountyAttachmentMetasForReport(reportId, metas)
    const msg = e instanceof Error ? e.message : ''
    const mapped = mapThreadUploadError(msg)
    if (mapped) {
      return NextResponse.json({ error: mapped.error }, { status: mapped.status })
    }
    console.error('[bug-bounty/my-reports/thread]', e)
    return NextResponse.json({ error: 'Не удалось обработать вложения' }, { status: 500 })
  }

  const result = await appendParticipantBugBountyThreadMessage({
    reportId,
    participantId: participant.id,
    text: bodyText,
    attachments: metas.length > 0 ? metas : null,
  })
  if (!result.ok) {
    await removeBugBountyAttachmentMetasForReport(reportId, metas)
    return NextResponse.json({ error: result.error }, { status: result.status })
  }

  const next = await prisma.bugBountyReport.findFirst({
    where: { id: reportId, participantId: participant.id },
    select: { status: true },
  })

  return NextResponse.json({
    success: true,
    reportStatus: next?.status != null ? String(next.status) : null,
  })
  } catch (e) {
    console.error('[bug-bounty/my-reports/thread POST]', e)
    return NextResponse.json(
      {
        error:
          'Не удалось отправить сообщение. Частая причина — не применена миграция БД (поле attachments). Выполните: npx prisma migrate deploy',
      },
      { status: 500 },
    )
  }
}
