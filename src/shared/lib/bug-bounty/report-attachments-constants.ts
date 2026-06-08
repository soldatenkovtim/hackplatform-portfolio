export type BugBountyAttachmentKind = 'image' | 'video'

export type BugBountyAttachmentMeta = {
  id: string
  mime: string
  kind: BugBountyAttachmentKind
  name: string
}

export const MAX_BUG_BOUNTY_FILES = 5
export const MAX_BUG_BOUNTY_IMAGE_BYTES = 12 * 1024 * 1024
export const MAX_BUG_BOUNTY_VIDEO_BYTES = 45 * 1024 * 1024

/**
 * Size чанка для загрузки крупных файлов.
 * Если файл больше — клиент режет его на куски по этому размеру и шлёт последовательно.
 * 800 KB — запас под дефолтный `client_max_body_size 1M` у nginx в корпоративном контуре HackPlatform.
 * Если выяснится, что лимит прокси ещё меньше — уменьшаем здесь.
 */
export const BUG_BOUNTY_CHUNK_SIZE = 800 * 1024

/**
 * Порог, с которого клиент переключается с обычной multipart-отправки на чанковую.
 * Мелкие файлы (мелкие картинки) по-прежнему идут одним запросом через `files[]` — это быстрее.
 */
export const BUG_BOUNTY_CHUNK_THRESHOLD = BUG_BOUNTY_CHUNK_SIZE

/** Максимум чанков на один файл = достаточно для самого крупного видео (45 МБ). */
export const MAX_BUG_BOUNTY_CHUNKS_PER_FILE = Math.ceil(MAX_BUG_BOUNTY_VIDEO_BYTES / BUG_BOUNTY_CHUNK_SIZE) + 4

/** Лимит на одного participant: сколько незавершённых (reportId=null) загрузок он может накопить. */
export const MAX_PENDING_UPLOADS_PER_PARTICIPANT = MAX_BUG_BOUNTY_FILES * 2

/** Возраст, после которого незавершённая загрузка считается брошенной и подчищается. */
export const PENDING_UPLOAD_TTL_MS = 60 * 60 * 1000 // 1 hour

const UPLOAD_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
export function isSafeBugBountyUploadId(id: string): boolean {
  return UPLOAD_ID_RE.test(id)
}

const IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])
const VIDEO_MIMES = new Set(['video/mp4', 'video/webm', 'video/quicktime'])

const FILE_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function classifyAttachmentKind(mime: string): BugBountyAttachmentKind | null {
  if (IMAGE_MIMES.has(mime)) return 'image'
  if (VIDEO_MIMES.has(mime)) return 'video'
  return null
}

export function isAllowedBugBountyMime(mime: string): boolean {
  return classifyAttachmentKind(mime) !== null
}

export function maxBytesForMime(mime: string): number {
  return classifyAttachmentKind(mime) === 'video'
    ? MAX_BUG_BOUNTY_VIDEO_BYTES
    : MAX_BUG_BOUNTY_IMAGE_BYTES
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

export function parseBugBountyAttachmentsJson(raw: unknown): BugBountyAttachmentMeta[] {
  let data: unknown = raw
  if (typeof data === 'string') {
    const t = data.trim()
    if (!t || t === 'null') return []
    try {
      data = JSON.parse(t) as unknown
    } catch {
      return []
    }
  }
  if (data == null) return []
  if (!Array.isArray(data)) return []
  const out: BugBountyAttachmentMeta[] = []
  for (const item of data) {
    if (!isRecord(item)) continue
    const id = typeof item.id === 'string' ? item.id : ''
    const mime = typeof item.mime === 'string' ? item.mime : ''
    const kind = item.kind === 'image' || item.kind === 'video' ? item.kind : null
    const nameRaw = typeof item.name === 'string' ? item.name.slice(0, 240).trim() : ''
    const name = nameRaw.length > 0 ? nameRaw : 'вложение'
    if (!id || !mime || !kind) continue
    if (!FILE_ID_RE.test(id)) continue
    if (!isAllowedBugBountyMime(mime)) continue
    if (classifyAttachmentKind(mime) !== kind) continue
    out.push({ id, mime, kind, name })
  }
  return out
}

/** Ищет метаданные файла в нескольких JSON-полях (вложения репорта и сообщений треда). */
export function findBugBountyAttachmentMetaInSources(
  sources: readonly unknown[],
  fileId: string,
): BugBountyAttachmentMeta | null {
  for (const raw of sources) {
    const list = parseBugBountyAttachmentsJson(raw)
    const m = list.find((a) => a.id === fileId)
    if (m) return m
  }
  return null
}

export function isSafeBugBountyFileId(fileId: string): boolean {
  return FILE_ID_RE.test(fileId)
}
