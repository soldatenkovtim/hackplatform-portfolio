/**
 * Одноразовый перенос рантайм-данных админки (соревнования, рейтинги, датасеты, курсы,
 * загруженные картинки) из старого каталога `<cwd>/.data` в персистентный каталог на томе.
 *
 * Зачем: раньше данные писались внутрь контейнера (`<cwd>/.data`) и пропадали при передеплое.
 * Теперь они хранятся рядом с SQLite-базой на постоянном томе. Этот скрипт при старте копирует
 * остатки из легаси-каталога в новый, если новый ещё пуст — чтобы не потерять уже созданное.
 *
 * Безопасно: ничего не перезаписывает (копирует только отсутствующие файлы) и не падает при ошибках.
 */
import fs from 'node:fs'
import path from 'node:path'

function resolveRuntimeDataDir() {
  const explicit = process.env.APP_DATA_DIR?.trim()
  if (explicit) {
    return path.isAbsolute(explicit) ? explicit : path.join(process.cwd(), explicit)
  }
  const dbUrl = process.env.DATABASE_URL?.trim()
  if (dbUrl && dbUrl.startsWith('file:')) {
    const filePart = dbUrl.slice('file:'.length)
    if (filePart && path.isAbsolute(filePart)) {
      return path.join(path.dirname(filePart), 'app-data')
    }
  }
  return path.join(process.cwd(), '.data')
}

function copyRecursive(src, dest) {
  const stat = fs.statSync(src)
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true })
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry))
    }
    return
  }
  // Не перезаписываем уже существующие файлы в целевом каталоге.
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(src, dest)
  }
}

try {
  const legacyDir = path.join(process.cwd(), '.data')
  const targetDir = resolveRuntimeDataDir()

  if (path.resolve(legacyDir) === path.resolve(targetDir)) {
    // Дев/локалка: каталоги совпадают — переносить нечего.
    process.exit(0)
  }

  if (!fs.existsSync(legacyDir)) {
    process.exit(0)
  }

  const targetCompetitions = path.join(targetDir, 'competitions.json')
  if (fs.existsSync(targetCompetitions)) {
    // На томе уже есть данные — ничего не трогаем.
    console.log('[migrate-data-dir] target already has competitions.json, skip')
    process.exit(0)
  }

  console.log(`[migrate-data-dir] copying ${legacyDir} -> ${targetDir}`)
  copyRecursive(legacyDir, targetDir)
  console.log('[migrate-data-dir] done')
} catch (error) {
  console.warn('[migrate-data-dir] skipped due to error:', error?.message || error)
}
