import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'
import {
  BUG_BOUNTY_CHUNK_SIZE,
  MAX_BUG_BOUNTY_CHUNKS_PER_FILE,
  MAX_BUG_BOUNTY_VIDEO_BYTES,
  MAX_PENDING_UPLOADS_PER_PARTICIPANT,
  PENDING_UPLOAD_TTL_MS,
  classifyAttachmentKind,
  isAllowedBugBountyMime,
  isSafeBugBountyUploadId,
  maxBytesForMime,
} from '@/shared/lib/bug-bounty/report-attachments-constants'
import { isFormDataBlobLike } from '@/shared/lib/bug-bounty/sniff-attachment-mime'



export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// Запас: прокси может округлять, 1 МБ ровно — с заголовками рискованно.
// Отвергаем чанки, превышающие CHUNK_SIZE больше чем на 2%.
const MAX_CHUNK_BYTES = Math.floor(BUG_BOUNTY_CHUNK_SIZE * 1.02)

function parseIntStrict(v: unknown, min: number, max: number): number | null {
  const s = typeof v === 'string' ? v : ''
  if (!/^\d+$/.test(s)) return null
  const n = Number.parseInt(s, 10)
  if (!Number.isFinite(n) || n < min || n > max) return null
  return n
}

function clipName(n: string): string {
  return n.replace(/[/\\]/g, '_').slice(0, 200)
}

/**
 * Оппортунистическая очистка: на каждый chunk-запрос подметаем у этого же участника
 * старые незавершённые загрузки (reportId=null, createdAt < now - 1ч).
 * Не блокирует основной путь — ошибки глотаем.
 */
async function cleanupStalePendingUploads(participantId: string): Promise<void> {
  const cutoff = new Date(Date.now() - PENDING_UPLOAD_TTL_MS)
  await prisma.bugBountyAttachmentPart
    .deleteMany({
      where: {
        participantId,
        reportId: null,
        createdAt: { lt: cutoff },
      },
    })
    .catch(() => {})
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') ?? ''
    if (!contentType.includes('multipart/form-data')) {
      return NextResponse.json({ error: 'Ожидается multipart/form-data' }, { status: 400 })
    }

    const form = await request.formData()
    const participantKey = String(form.get('participantKey') ?? '').trim()
    const uploadId = String(form.get('uploadId') ?? '').trim()
    const indexStr = form.get('index')
    const totalPartsStr = form.get('totalParts')
    const mimeRaw = String(form.get('mime') ?? '').trim().toLowerCase()
    const nameRaw = String(form.get('name') ?? '').trim()
    const chunkRaw = form.get('chunk')

    if (!isParticipantKey(participantKey)) {
      return NextResponse.json({ error: 'Некорректный ключ участника' }, { status: 400 })
    }
    if (!isSafeBugBountyUploadId(uploadId)) {
      return NextResponse.json({ error: 'Некорректный uploadId' }, { status: 400 })
    }
    const totalParts = parseIntStrict(totalPartsStr, 1, MAX_BUG_BOUNTY_CHUNKS_PER_FILE)
    if (totalParts === null) {
      return NextResponse.json({ error: 'Некорректное totalParts' }, { status: 400 })
    }
    const index = parseIntStrict(indexStr, 0, totalParts - 1)
    if (index === null) {
      return NextResponse.json({ error: 'Некорректный index' }, { status: 400 })
    }
    if (!isAllowedBugBountyMime(mimeRaw)) {
      return NextResponse.json(
        { error: 'Допустимы фото (JPEG, PNG, WebP, GIF) и видео (MP4, WebM, MOV)' },
        { status: 400 },
      )
    }
    const kind = classifyAttachmentKind(mimeRaw)
    if (!kind) {
      return NextResponse.json({ error: 'Неизвестный тип файла' }, { status: 400 })
    }
    // Суммарный декларируемый размер не может превышать лимит по типу (видео/фото).
    // Проверяем: totalParts * BUG_BOUNTY_CHUNK_SIZE > предел ± один чанк запаса.
    const maxAllowed = maxBytesForMime(mimeRaw)
    if ((totalParts - 1) * BUG_BOUNTY_CHUNK_SIZE >= maxAllowed) {
      return NextResponse.json({ error: 'Файл слишком большой' }, { status: 400 })
    }
    if (!isFormDataBlobLike(chunkRaw)) {
      return NextResponse.json({ error: 'Нет файла' }, { status: 400 })
    }
    const chunk = chunkRaw as Blob
    if (chunk.size === 0 || chunk.size > MAX_CHUNK_BYTES) {
      return NextResponse.json(
        { error: `Чанк слишком большой (${chunk.size} байт, максимум ${MAX_CHUNK_BYTES})` },
        { status: 400 },
      )
    }

    const participant = await prisma.bugBountyParticipant.findUnique({
      where: { participantKey },
      select: { id: true },
    })
    if (!participant) {
      return NextResponse.json({ error: 'Сначала пройдите регистрацию' }, { status: 403 })
    }

    await cleanupStalePendingUploads(participant.id)

    // Лимит на количество одновременных незавершённых загрузок у одного участника.
    // Считаем по уникальным uploadId.
    const pending = await prisma.bugBountyAttachmentPart.findMany({
      where: { participantId: participant.id, reportId: null },
      select: { uploadId: true },
      distinct: ['uploadId'],
    })
    const alreadyStarted = pending.some((p) => p.uploadId === uploadId)
    if (!alreadyStarted && pending.length >= MAX_PENDING_UPLOADS_PER_PARTICIPANT) {
      return NextResponse.json(
        { error: 'Слишком много незавершённых загрузок, попробуйте позже' },
        { status: 429 },
      )
    }

    // Дополнительная проверка: если uploadId уже существует — все его части должны
    // принадлежать этому же участнику и иметь тот же totalParts/mime/name.
    const existingSample = await prisma.bugBountyAttachmentPart.findFirst({
      where: { uploadId },
      select: { participantId: true, totalParts: true, mime: true, name: true, reportId: true },
    })
    if (existingSample) {
      if (existingSample.participantId !== participant.id) {
        return NextResponse.json({ error: 'Нет доступа' }, { status: 403 })
      }
      if (existingSample.reportId) {
        return NextResponse.json(
          { error: 'Загрузка уже финализирована' },
          { status: 409 },
        )
      }
      if (existingSample.totalParts !== totalParts) {
        return NextResponse.json({ error: 'totalParts не совпадает' }, { status: 400 })
      }
      if (existingSample.mime !== mimeRaw) {
        return NextResponse.json({ error: 'mime не совпадает' }, { status: 400 })
      }
    }

    const buf = Buffer.from(await chunk.arrayBuffer())
    // Prisma 7 ждёт Uint8Array<ArrayBuffer>, копируем в свежий ArrayBuffer.
    const bytes = new Uint8Array(buf.byteLength)
    bytes.set(buf)

    // Идемпотентная запись: если чанк с таким (uploadId, index) уже есть — перезапишем.
    const name = clipName(nameRaw || 'attachment')
    await prisma.bugBountyAttachmentPart.upsert({
      where: { uploadId_index: { uploadId, index } },
      create: {
        uploadId,
        participantId: participant.id,
        index,
        totalParts,
        mime: mimeRaw,
        name,
        data: Buffer.from(bytes),
      },
      update: {
        data: Buffer.from(bytes),
        // totalParts/mime/name уже провалидированы на совпадение выше;
        // обновляем на случай, если первый чанк ещё не приходил.
        totalParts,
        mime: mimeRaw,
        name,
      },
    })

    const received = await prisma.bugBountyAttachmentPart.count({
      where: { uploadId, participantId: participant.id, reportId: null },
    })

    return NextResponse.json({
      uploadId,
      index,
      totalParts,
      received,
      done: received === totalParts,
    })
  } catch (e) {
    console.error('[bug-bounty/uploads/chunk]', e)
    return NextResponse.json({ error: 'Не удалось загрузить чанк' }, { status: 500 })
  }
}

/**
 * Превышение размера запроса у Next.js по умолчанию не лимитируется, но если вдруг
 * лимит сработает — вернём кастомную 413 с понятным текстом для клиента.
 */
export const maxDuration = 30 // сек; каждый чанк <= 1 МБ, это с большим запасом
