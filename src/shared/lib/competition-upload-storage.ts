import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'

/** Персистентное storage: каталог данных лежит на постоянном томе (рядом с SQLite-базой на проде). */
export const COMPETITION_UPLOAD_DIR = dataPath('competitions', 'uploads')

/** Старые загрузки в public (локальная разработка). */
const LEGACY_PUBLIC_UPLOAD_DIR = path.join(process.cwd(), 'public', 'competitions', 'uploads')

const ALLOWED_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'])

const FILE_NAME_RE = /^comp-\d+-[a-zA-Z0-9._-]+\.(png|jpe?g|webp|gif|svg)$/i

export function sanitizeCompetitionUploadFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80)
}

export function isValidCompetitionUploadFileName(fileName: string): boolean {
  return FILE_NAME_RE.test(fileName) && !fileName.includes('..')
}

export function competitionUploadApiPath(fileName: string): string {
  return `/api/competitions/uploads/${fileName}`
}

/** Публичный URL для сохранения в JSON (отдаётся через API). */
export function competitionUploadPublicUrl(fileName: string): string {
  return competitionUploadApiPath(fileName)
}

export function parseCompetitionUploadFileName(urlOrPath: string): string | null {
  const trimmed = urlOrPath.trim()
  if (!trimmed) return null
  const patterns = [
    /^\/api\/competitions\/uploads\/([^/?#]+)$/,
    /^\/competitions\/uploads\/([^/?#]+)$/,
  ]
  for (const re of patterns) {
    const m = re.exec(trimmed)
    if (m?.[1] && isValidCompetitionUploadFileName(m[1])) return m[1]
  }
  return null
}

/**
 * Для <img> и react-easy-crop: старые пути `/competitions/uploads/...` → API.
 */
export function resolveCompetitionUploadSrc(src: string): string {
  if (!src) return src
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src
  }
  const fileName = parseCompetitionUploadFileName(src)
  if (fileName) return competitionUploadApiPath(fileName)
  return src
}

export function resolveCompetitionUploadFilePath(fileName: string): string | null {
  if (!isValidCompetitionUploadFileName(fileName)) return null
  const primary = path.join(COMPETITION_UPLOAD_DIR, fileName)
  if (fs.existsSync(primary)) return primary
  const legacy = path.join(LEGACY_PUBLIC_UPLOAD_DIR, fileName)
  if (fs.existsSync(legacy)) return legacy
  return null
}

export function mimeTypeForCompetitionUpload(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase()
  switch (ext) {
    case '.png':
      return 'image/png'
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg'
    case '.webp':
      return 'image/webp'
    case '.gif':
      return 'image/gif'
    case '.svg':
      return 'image/svg+xml'
    default:
      return 'application/octet-stream'
  }
}

export async function saveCompetitionUploadFile(
  file: Blob,
  rawName: string,
): Promise<{ fileName: string; url: string }> {
  const name = rawName || 'image'
  const ext = path.extname(name).toLowerCase()
  if (!ALLOWED_EXT.has(ext)) {
    throw new Error(`Unsupported format: ${ext}`)
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('File too large')
  }

  if (!fs.existsSync(COMPETITION_UPLOAD_DIR)) {
    fs.mkdirSync(COMPETITION_UPLOAD_DIR, { recursive: true })
  }

  const baseName = sanitizeCompetitionUploadFileName(path.basename(name, ext))
  const fileName = `comp-${Date.now()}-${baseName}${ext}`
  const filePath = path.join(COMPETITION_UPLOAD_DIR, fileName)

  const buf = Buffer.from(await file.arrayBuffer())
  fs.writeFileSync(filePath, buf)

  return { fileName, url: competitionUploadPublicUrl(fileName) }
}
