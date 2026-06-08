import { BUG_BOUNTY_CHUNK_SIZE } from './report-attachments-constants'

export type ChunkUploadProgress = {
  uploadedBytes: number
  totalBytes: number
  percent: number
  partIndex: number
  totalParts: number
}

function generateUploadId(): string {
  // crypto.randomUUID есть в современных браузерах и на ноде; форма v4 подходит под UPLOAD_ID_RE.
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // Fallback: ручной UUID v4 (нужен лишь если вдруг крипты нет, что на прод-браузерах не бывает).
  const bytes = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

export class ChunkUploadError extends Error {
  readonly status: number
  readonly partIndex: number
  constructor(message: string, status: number, partIndex: number) {
    super(message)
    this.name = 'ChunkUploadError'
    this.status = status
    this.partIndex = partIndex
  }
}

/**
 * Режем файл на куски по BUG_BOUNTY_CHUNK_SIZE и последовательно шлём в
 * POST /api/bug-bounty/uploads/chunk.
 * Каждый запрос меньше 1 МБ — пролезает через корпоративный прокси, который режет
 * полный POST с крупным видео.
 *
 * Возвращает uploadId, который передаётся в /api/bug-bounty/reports для финализации.
 * Кидает ChunkUploadError, если хоть один чанк не залился после одного ретрая.
 */
export async function uploadFileInChunks(
  file: File,
  participantKey: string,
  onProgress?: (progress: ChunkUploadProgress) => void,
  opts?: { signal?: AbortSignal },
): Promise<string> {
  const uploadId = generateUploadId()
  const totalParts = Math.max(1, Math.ceil(file.size / BUG_BOUNTY_CHUNK_SIZE))
  const mime = (file.type || '').trim().toLowerCase() || 'application/octet-stream'
  const name = file.name || 'attachment'

  let uploadedBytes = 0
  for (let i = 0; i < totalParts; i++) {
    if (opts?.signal?.aborted) {
      throw new ChunkUploadError('Cancel загрузки', 0, i)
    }
    const from = i * BUG_BOUNTY_CHUNK_SIZE
    const to = Math.min(from + BUG_BOUNTY_CHUNK_SIZE, file.size)
    const slice = file.slice(from, to)

    const fd = new FormData()
    fd.append('participantKey', participantKey)
    fd.append('uploadId', uploadId)
    fd.append('index', String(i))
    fd.append('totalParts', String(totalParts))
    fd.append('mime', mime)
    fd.append('name', name)
    fd.append('chunk', slice)

    // Один автоматический ретрай на чанк: покрывает флапающую сеть без сложного state.
    let lastError: ChunkUploadError | null = null
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch('/api/bug-bounty/uploads/chunk', {
          method: 'POST',
          body: fd,
          signal: opts?.signal,
        })
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string }
          lastError = new ChunkUploadError(
            data.error ?? `Loading error (HTTP ${res.status})`,
            res.status,
            i,
          )
          // 413/4xx от прокси/сервера — повторять смысла нет.
          if (res.status >= 400 && res.status < 500) break
          continue
        }
        lastError = null
        break
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Error сети'
        lastError = new ChunkUploadError(msg, 0, i)
      }
    }
    if (lastError) throw lastError

    uploadedBytes = to
    onProgress?.({
      uploadedBytes,
      totalBytes: file.size,
      percent: file.size > 0 ? (uploadedBytes / file.size) * 100 : 100,
      partIndex: i + 1,
      totalParts,
    })
  }

  return uploadId
}
