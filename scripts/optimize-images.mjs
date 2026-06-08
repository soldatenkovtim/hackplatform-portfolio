#!/usr/bin/env node
/**
 * Пережатие тяжёлых картинок в public/ без видимой потери качества.
 *
 * Что делает:
 *  - находит .png/.jpg/.jpeg/.webp больше порога (по умолчанию 400 КБ);
 *  - ужимает разрешение до разумного максимума по длинной стороне
 *    (по умолчанию 2560px, БЕЗ апскейла — мелкие не трогаем);
 *  - перекодирует с высоким качеством (mozjpeg / оптимизированный png);
 *  - формат и имя файла НЕ меняются → ссылки в коде остаются рабочими;
 *  - оригиналы сначала копируются в .image-backup/ (вне git), так что
 *    откатиться можно в любой момент.
 *
 * Запуск:
 *   node scripts/optimize-images.mjs            # пережать
 *   node scripts/optimize-images.mjs --dry      # только показать план
 *   node scripts/optimize-images.mjs --max=1920 # другой максимум стороны
 *   node scripts/optimize-images.mjs --restore  # вернуть оригиналы из бэкапа
 */
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PUBLIC_DIR = path.join(ROOT, 'public')
const BACKUP_DIR = path.join(ROOT, '.image-backup')

const args = process.argv.slice(2)
const DRY = args.includes('--dry')
const RESTORE = args.includes('--restore')
const MAX_SIDE = Number((args.find((a) => a.startsWith('--max=')) || '').split('=')[1]) || 2560
const MIN_BYTES = Number((args.find((a) => a.startsWith('--min=')) || '').split('=')[1]) || 400 * 1024

const JPEG_QUALITY = 82
const PNG_QUALITY = 90
const WEBP_QUALITY = 82

const exts = new Set(['.png', '.jpg', '.jpeg', '.webp'])

function fmt(bytes) {
  return (bytes / 1024 / 1024).toFixed(2) + ' MB'
}

async function walk(dir, out = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) {
      await walk(full, out)
    } else if (exts.has(path.extname(e.name).toLowerCase())) {
      out.push(full)
    }
  }
  return out
}

async function restore() {
  let restored = 0
  const files = await walk(BACKUP_DIR).catch(() => [])
  for (const backupPath of files) {
    const rel = path.relative(BACKUP_DIR, backupPath)
    const target = path.join(PUBLIC_DIR, rel)
    await fs.copyFile(backupPath, target)
    restored++
  }
  console.log(`Восстановлено из бэкапа: ${restored} файлов`)
}

async function optimizeOne(file) {
  const ext = path.extname(file).toLowerCase()
  const statBefore = await fs.stat(file)
  if (statBefore.size < MIN_BYTES) return null

  const input = sharp(file, { failOn: 'none' })
  const meta = await input.metadata()

  // Ресайз только вниз: если картинка уже меньше максимума — оставляем как есть.
  const needsResize = (meta.width && meta.width > MAX_SIDE) || (meta.height && meta.height > MAX_SIDE)
  let pipeline = input.rotate() // учитываем EXIF-ориентацию
  if (needsResize) {
    pipeline = pipeline.resize({
      width: MAX_SIDE,
      height: MAX_SIDE,
      fit: 'inside',
      withoutEnlargement: true,
    })
  }

  if (ext === '.png') {
    pipeline = pipeline.png({ quality: PNG_QUALITY, compressionLevel: 9, effort: 9, palette: true })
  } else if (ext === '.webp') {
    if (meta.pages && meta.pages > 1) {
      pipeline = sharp(file, { failOn: 'none', animated: true }).rotate()
      if (needsResize) {
        pipeline = pipeline.resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
      }
    }
    pipeline = pipeline.webp({ quality: WEBP_QUALITY, effort: 5 })
  } else {
    pipeline = pipeline.jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
  }

  const buf = await pipeline.toBuffer()

  // Не записываем, если пережатие ничего не дало (или сделало хуже).
  if (buf.length >= statBefore.size) {
    return { file, before: statBefore.size, after: statBefore.size, skipped: true }
  }

  if (!DRY) {
    const rel = path.relative(PUBLIC_DIR, file)
    const backupPath = path.join(BACKUP_DIR, rel)
    // Бэкапим оригинал только один раз (чтобы повторный прогон не затёр оригинал).
    try {
      await fs.access(backupPath)
    } catch {
      await fs.mkdir(path.dirname(backupPath), { recursive: true })
      await fs.copyFile(file, backupPath)
    }
    await fs.writeFile(file, buf)
  }

  return { file, before: statBefore.size, after: buf.length }
}

async function main() {
  if (RESTORE) {
    await restore()
    return
  }

  const files = await walk(PUBLIC_DIR)
  let totalBefore = 0
  let totalAfter = 0
  let changed = 0

  for (const file of files) {
    try {
      const res = await optimizeOne(file)
      if (!res) continue
      totalBefore += res.before
      totalAfter += res.after
      if (!res.skipped && res.after < res.before) {
        changed++
        const rel = path.relative(PUBLIC_DIR, file)
        const pct = (100 * (1 - res.after / res.before)).toFixed(0)
        console.log(`${DRY ? '[dry] ' : ''}${rel}: ${fmt(res.before)} → ${fmt(res.after)} (-${pct}%)`)
      }
    } catch (err) {
      console.warn(`! пропуск ${path.relative(PUBLIC_DIR, file)}: ${err.message}`)
    }
  }

  console.log('\n— Итого —')
  console.log(`Обработано (тяжёлых) файлов: ${changed}`)
  console.log(`Было:  ${fmt(totalBefore)}`)
  console.log(`Стало: ${fmt(totalAfter)}`)
  if (totalBefore > 0) {
    console.log(`Экономия: ${fmt(totalBefore - totalAfter)} (-${(100 * (1 - totalAfter / totalBefore)).toFixed(0)}%)`)
  }
  if (DRY) console.log('\n(dry-run: файлы не изменены)')
  else console.log(`\nОригиналы сохранены в ${path.relative(ROOT, BACKUP_DIR)}/ . Откат: node scripts/optimize-images.mjs --restore`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
