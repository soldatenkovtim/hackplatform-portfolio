import { randomUUID } from 'node:crypto'
import { Prisma } from '@prisma/client'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'
import {
  MAX_BUG_BOUNTY_FILES,
  classifyAttachmentKind,
  finalizeBugBountyChunkedUpload,
  isAllowedBugBountyMime,
  isSafeBugBountyUploadId,
  maxBytesForMime,
  removeBugBountyReportUploads,
  type BugBountyAttachmentMeta,
  writeBugBountyAttachment,
} from '@/shared/lib/bug-bounty/report-attachments'
import {
  isFormDataBlobLike,
  sniffAttachmentMime,
} from '@/shared/lib/bug-bounty/sniff-attachment-mime'
import { resolveProductAndActiveSeason } from '@/shared/lib/bug-bounty/products'
import {
  buildPlainDescriptionFromQuestionnaire,
  questionnaireTitleFromData,
  validateQuestionnairePayloadForCreate,
} from '@/shared/lib/bug-bounty/report-questionnaire'


export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type JsonBody = {
  participantKey?: string
  title?: string
  description?: string
  productSlug?: string
  questionnaire?: unknown
}

const MAX_TITLE = 200
const MAX_DESC = 12_000

function fileNameFromBlob(b: Blob & { name?: string }): string {
  const n = typeof b.name === 'string' ? b.name : 'attachment'
  return n.replace(/[/\\]/g, '_').slice(0, 200)
}

async function createReportWithOptionalFiles(
  participantId: string,
  productId: string,
  seasonId: string,
  title: string,
  description: string,
  fileParts: (Blob & { name?: string })[],
  uploadIds: string[],
  questionnaire: Prisma.InputJsonValue | undefined,
): Promise<{ id: string; createdAt: Date }> {
  const report = await prisma.bugBountyReport.create({
    data: {
      participantId,
      productId,
      seasonId,
      title,
      description,
      ...(questionnaire !== undefined
        ? {
            questionnaire:
              typeof questionnaire === 'string' ? questionnaire : JSON.stringify(questionnaire),
          }
        : {}),
    },
    select: { id: true, createdAt: true },
  })

  const metas: BugBountyAttachmentMeta[] = []

  try {
    // 1. Старый путь: мелкие файлы, прошедшие через multipart в одном запросе.
    for (const file of fileParts) {
      if (metas.length >= MAX_BUG_BOUNTY_FILES) break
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
      await writeBugBountyAttachment(report.id, fileId, mime, buf)
      metas.push({ id: fileId, mime, kind, name })
    }

    // 2. Новый путь: крупные файлы, которые пришли чанками через /uploads/chunk.
    for (const uploadId of uploadIds) {
      if (metas.length >= MAX_BUG_BOUNTY_FILES) break
      if (!isSafeBugBountyUploadId(uploadId)) {
        throw new Error('BAD_UPLOAD_ID')
      }
      const meta = await finalizeBugBountyChunkedUpload(participantId, report.id, uploadId)
      metas.push(meta)
    }

    if (metas.length > 0) {
      await prisma.bugBountyReport.update({
        where: { id: report.id },
        data: { attachments: JSON.stringify(metas) },
      })
    }
  } catch (e) {
    await removeBugBountyReportUploads(report.id).catch(() => {})
    await prisma.bugBountyReport.delete({ where: { id: report.id } }).catch(() => {})
    throw e
  }

  return report
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') ?? ''

    let participantKey = ''
    let title = ''
    let description = ''
    let productSlug = ''
    let files: (Blob & { name?: string })[] = []
    let uploadIds: string[] = []
    let questionnaireJson: Prisma.InputJsonValue | undefined

    if (contentType.includes('multipart/form-data')) {
      const form = await request.formData()
      participantKey = String(form.get('participantKey') ?? '').trim()
      title = String(form.get('title') ?? '').trim()
      description = String(form.get('description') ?? '').trim()
      productSlug = String(form.get('productSlug') ?? '').trim()
      const qRaw = form.get('questionnaire')
      if (typeof qRaw === 'string' && qRaw.trim()) {
        let parsed: unknown
        try {
          parsed = JSON.parse(qRaw) as unknown
        } catch {
          return NextResponse.json({ error: 'Некорректный JSON анкеты' }, { status: 400 })
        }
        const validated = validateQuestionnairePayloadForCreate(parsed)
        if (!validated.ok) {
          return NextResponse.json({ error: validated.error }, { status: 400 })
        }
        title = questionnaireTitleFromData(validated.data)
        description = buildPlainDescriptionFromQuestionnaire(validated.data)
        questionnaireJson = validated.data as unknown as Prisma.InputJsonValue
      }
      const raw = form.getAll('files')
      files = raw.filter(isFormDataBlobLike) as (Blob & { name?: string })[]
      uploadIds = form
        .getAll('uploadIds')
        .map((v) => (typeof v === 'string' ? v.trim() : ''))
        .filter((v) => v.length > 0)
      if (files.length + uploadIds.length > MAX_BUG_BOUNTY_FILES) {
        return NextResponse.json(
          { error: `Не больше ${MAX_BUG_BOUNTY_FILES} файлов` },
          { status: 400 },
        )
      }
    } else {
      const body = (await request.json()) as JsonBody
      participantKey = body.participantKey?.trim() ?? ''
      productSlug = body.productSlug?.trim() ?? ''
      if (body.questionnaire !== undefined && body.questionnaire !== null) {
        const validated = validateQuestionnairePayloadForCreate(body.questionnaire)
        if (!validated.ok) {
          return NextResponse.json({ error: validated.error }, { status: 400 })
        }
        title = questionnaireTitleFromData(validated.data)
        description = buildPlainDescriptionFromQuestionnaire(validated.data)
        questionnaireJson = validated.data as unknown as Prisma.InputJsonValue
      } else {
        title = body.title?.trim() ?? ''
        description = body.description?.trim() ?? ''
      }
    }

    if (!isParticipantKey(participantKey)) {
      return NextResponse.json({ error: 'Некорректный ключ участника' }, { status: 400 })
    }
    if (!title || title.length > MAX_TITLE) {
      return NextResponse.json({ error: 'Укажите название бага' }, { status: 400 })
    }
    if (!description || description.length > MAX_DESC) {
      return NextResponse.json({ error: 'Добавьте описание' }, { status: 400 })
    }

    const productResolution = await resolveProductAndActiveSeason(productSlug)
    if (!productResolution.ok) {
      if (productResolution.reason === 'PRODUCT_NOT_FOUND') {
        return NextResponse.json({ error: 'Неизвестный продукт' }, { status: 404 })
      }
      return NextResponse.json(
        { error: 'Сейчас нет активного сезона багбаунти, попробуйте позже' },
        { status: 409 },
      )
    }
    const { product, season } = productResolution

    const participant = await prisma.bugBountyParticipant.findUnique({
      where: { participantKey },
      select: { id: true },
    })

    if (!participant) {
      return NextResponse.json({ error: 'Сначала пройдите регистрацию' }, { status: 403 })
    }

    // Лениво создаём membership на этот сезон, чтобы участник появился в выборках
    // продуктового/сезонного админа даже без формальной регистрации в этом сезоне.
    await prisma.bugBountyMembership.upsert({
      where: {
        seasonId_participantId: {
          seasonId: season.id,
          participantId: participant.id,
        },
      },
      create: { seasonId: season.id, participantId: participant.id },
      update: {},
    })

    const report = await createReportWithOptionalFiles(
      participant.id,
      product.id,
      season.id,
      title,
      description,
      files,
      uploadIds,
      questionnaireJson,
    )

    return NextResponse.json({ success: true, id: report.id, createdAt: report.createdAt })
  } catch (e) {
    const msg = (e as Error).message
    if (msg === 'BAD_FILE_TYPE') {
      return NextResponse.json(
        { error: 'Допустимы фото (JPEG, PNG, WebP, GIF) и видео (MP4, WebM, MOV)' },
        { status: 400 },
      )
    }
    if (msg === 'FILE_TOO_LARGE') {
      return NextResponse.json(
        { error: 'Файл слишком большой: до 12 МБ для фото, до 45 МБ для видео' },
        { status: 400 },
      )
    }
    if (msg === 'UPLOAD_NOT_FOUND' || msg === 'UPLOAD_INCOMPLETE' || msg === 'UPLOAD_CORRUPTED') {
      return NextResponse.json(
        { error: 'Загрузка видео не завершилась, попробуйте ещё раз' },
        { status: 400 },
      )
    }
    if (msg === 'UPLOAD_RACE') {
      return NextResponse.json(
        { error: 'Двойная отправка, попробуйте ещё раз' },
        { status: 409 },
      )
    }
    if (msg === 'BAD_UPLOAD_ID') {
      return NextResponse.json({ error: 'Некорректный uploadId' }, { status: 400 })
    }

    const isQuestionnaireSchemaIssue =
      /P2022/i.test(msg) ||
      /no such column[^\n]*questionnaire/i.test(msg) ||
      /SQLITE_ERROR: no such column[^\n]*questionnaire/i.test(msg) ||
      /unknown column[^\n]*questionnaire/i.test(msg) ||
      /Unknown argument [`']questionnaire[`']/i.test(msg) ||
      (/does not exist/i.test(msg) && /questionnaire/i.test(msg))

    if (isQuestionnaireSchemaIssue) {
      console.error('[bug-bounty/reports] questionnaire / schema', msg)
      return NextResponse.json(
        {
          error:
            'База данных не обновлена: нет поля анкеты репорта. Нужна миграция Prisma (колонка questionnaire у BugBountyReport) и пересборка с актуальным prisma generate.',
        },
        { status: 503 },
      )
    }

    console.error('[bug-bounty/reports]', e)
    const debug =
      process.env.NODE_ENV !== 'production' && msg
        ? { debugMessage: msg.slice(0, 500) }
        : {}
    return NextResponse.json({ error: 'Не удалось сохранить репорт', ...debug }, { status: 500 })
  }
}
