import fs from 'node:fs/promises'
import path from 'node:path'
import { prisma } from '@/shared/lib/db'
import type { BugBountyAttachmentMeta } from './report-attachments-constants'
import {
  classifyAttachmentKind,
  isAllowedBugBountyMime,
  maxBytesForMime,
} from './report-attachments-constants'

export type { BugBountyAttachmentKind, BugBountyAttachmentMeta } from './report-attachments-constants'
export {
  BUG_BOUNTY_CHUNK_SIZE,
  BUG_BOUNTY_CHUNK_THRESHOLD,
  MAX_BUG_BOUNTY_FILES,
  MAX_BUG_BOUNTY_IMAGE_BYTES,
  MAX_BUG_BOUNTY_VIDEO_BYTES,
  MAX_BUG_BOUNTY_CHUNKS_PER_FILE,
  classifyAttachmentKind,
  findBugBountyAttachmentMetaInSources,
  isAllowedBugBountyMime,
  maxBytesForMime,
  parseBugBountyAttachmentsJson,
  isSafeBugBountyFileId,
  isSafeBugBountyUploadId,
} from './report-attachments-constants'

// Раньше файлы stored на диске контейнера в этой папке.
// Теперь бинарники лежат в БД (BugBountyAttachmentBlob), чтобы переживать передеплой Coolify.
// Путь оставлен для обратной совместимости: при чтении используется как fallback,
// если вдруг где-то ещё остался файл на смонтированном volume'е.
export function getBugBountyUploadRoot(): string {
  return path.join(process.cwd(), 'data', 'bug-bounty-uploads')
}

export function getBugBountyReportFilePath(reportId: string, fileId: string): string {
  return path.join(getBugBountyUploadRoot(), reportId, fileId)
}

/**
 * Save бинарные данные вложения в БД.
 * Если запись с таким fileId уже существует — перезаписывает (upsert).
 */
export async function writeBugBountyAttachment(
  reportId: string,
  fileId: string,
  mime: string,
  data: Buffer,
): Promise<void> {
  const blobData = Buffer.from(data)

  await prisma.bugBountyAttachmentBlob.upsert({
    where: { fileId },
    create: {
      fileId,
      reportId,
      mime,
      data: blobData,
    },
    update: {
      reportId,
      mime,
      data: blobData,
    },
  })
}

export type BugBountyAttachmentPayload = {
  data: Buffer
  mime: string
}

/**
 * Прочитать бинарные данные вложения.
 * 1) Сначала собираем из чанков (BugBountyAttachmentPart) — это новые крупные вложения (видео).
 * 2) Если нет — смотрим одиночный BLOB (BugBountyAttachmentBlob) — там мелкие картинки.
 * 3) Если и там нет — fallback на диск (legacy до PR #171).
 * Возвращает null, если файла нет нигде.
 */
export async function readBugBountyAttachment(
  reportId: string,
  fileId: string,
): Promise<BugBountyAttachmentPayload | null> {
  // 1) Чанки. fileId == uploadId, reportId проставляется при финализации.
  const parts = await prisma.bugBountyAttachmentPart.findMany({
    where: { uploadId: fileId, reportId },
    orderBy: { index: 'asc' },
    select: { data: true, mime: true },
  })
  if (parts.length > 0) {
    const totalLength = parts.reduce((acc, p) => acc + p.data.byteLength, 0)
    const buffer = Buffer.allocUnsafe(totalLength)
    let offset = 0
    for (const p of parts) {
      buffer.set(p.data, offset)
      offset += p.data.byteLength
    }
    return { data: buffer, mime: parts[0].mime }
  }

  // 2) Одиночный BLOB (старый путь, картинки).
  const blob = await prisma.bugBountyAttachmentBlob.findUnique({
    where: { fileId },
    select: { reportId: true, mime: true, data: true },
  })
  if (blob && blob.reportId === reportId) {
    return {
      data: Buffer.from(blob.data),
      mime: blob.mime,
    }
  }

  // 3) Диск (legacy).
  try {
    const buf = await fs.readFile(getBugBountyReportFilePath(reportId, fileId))
    return { data: buf, mime: '' }
  } catch {
    return null
  }
}

/**
 * Delete все вложения репорта: одиночные BLOB'ы, чанки и остатки на диске, если есть.
 * Используется в error-flow при неудачном создании репорта.
 */
export async function removeBugBountyReportUploads(reportId: string): Promise<void> {
  await prisma.bugBountyAttachmentBlob
    .deleteMany({ where: { reportId } })
    .catch(() => {})

  await prisma.bugBountyAttachmentPart
    .deleteMany({ where: { reportId } })
    .catch(() => {})

  const dir = path.join(getBugBountyUploadRoot(), reportId)
  await fs.rm(dir, { recursive: true, force: true }).catch(() => {})
}

/**
 * Финализация чанковой загрузки: куски с reportId=null привязываются к репорту.
 * id в возвращаемых метаданных совпадает с uploadId (как при создании репорта).
 */
export async function finalizeBugBountyChunkedUpload(
  participantId: string,
  reportId: string,
  uploadId: string,
): Promise<BugBountyAttachmentMeta> {
  const parts = await prisma.bugBountyAttachmentPart.findMany({
    where: { uploadId, participantId, reportId: null },
    orderBy: { index: 'asc' },
    select: { index: true, totalParts: true, mime: true, name: true, data: true },
  })
  if (parts.length === 0) {
    throw new Error('UPLOAD_NOT_FOUND')
  }
  const { totalParts, mime, name } = parts[0]
  if (parts.length !== totalParts) {
    throw new Error('UPLOAD_INCOMPLETE')
  }
  for (let i = 0; i < totalParts; i++) {
    if (parts[i].index !== i) {
      throw new Error('UPLOAD_CORRUPTED')
    }
    if (parts[i].totalParts !== totalParts || parts[i].mime !== mime) {
      throw new Error('UPLOAD_CORRUPTED')
    }
  }
  if (!isAllowedBugBountyMime(mime)) {
    throw new Error('BAD_FILE_TYPE')
  }
  const kind = classifyAttachmentKind(mime)
  if (!kind) {
    throw new Error('BAD_FILE_TYPE')
  }

  const totalSize = parts.reduce((acc, p) => acc + p.data.byteLength, 0)
  if (totalSize > maxBytesForMime(mime)) {
    throw new Error('FILE_TOO_LARGE')
  }

  const attached = await prisma.bugBountyAttachmentPart.updateMany({
    where: { uploadId, participantId, reportId: null },
    data: { reportId },
  })
  if (attached.count !== totalParts) {
    throw new Error('UPLOAD_RACE')
  }

  return { id: uploadId, mime, kind, name }
}

/** Удаляет бинарники вложений, привязанных к репорту (BLOB и/or чанки по uploadId). */
export async function removeBugBountyAttachmentMetasForReport(
  reportId: string,
  metas: BugBountyAttachmentMeta[],
): Promise<void> {
  for (const m of metas) {
    await prisma.bugBountyAttachmentBlob.deleteMany({ where: { reportId, fileId: m.id } }).catch(() => {})
    await prisma.bugBountyAttachmentPart.deleteMany({ where: { reportId, uploadId: m.id } }).catch(() => {})
  }
}
