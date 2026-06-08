import path from 'path'

/**
 * Каталог для рантайм-данных, которые создаются/редактируются на проде через админку
 * (соревнования, рейтинги, датасеты, курсы, загруженные картинки и т.п.).
 *
 * ПРОБЛЕМА, которую это решает:
 * раньше всё писалось в `process.cwd()/.data`, т.е. внутрь контейнера приложения.
 * На Coolify/Nixpacks контейнер пересоздаётся при каждом деплое — папка `.data` исчезала,
 * и соревнования, созданные в админке, пропадали (оставался только пере-сеянный шаблон).
 *
 * РЕШЕНИЕ:
 * на проде SQLite-база лежит на постоянном томе (`DATABASE_URL=file:/data/hackplatform.db`, том на `/data`).
 * Кладём JSON-хранилище рядом с базой на тот же том — данные переживают передеплой без доп. настроек.
 *
 * Порядок выбора каталога:
 *   1) Явный `APP_DATA_DIR` — если задан, используем его (полный контроль).
 *   2) Каталог рядом с персистентной SQLite-базой, если `DATABASE_URL=file:/абсолютный/путь.db`.
 *      Берём директорию базы и добавляем `app-data` → данные на том же постоянном томе.
 *   3) Локалка/дев: `process.cwd()/.data` (поведение не меняется).
 */
function resolveRuntimeDataDir(): string {
  const explicit = process.env.APP_DATA_DIR?.trim()
  if (explicit) {
    return path.isAbsolute(explicit) ? explicit : path.join(process.cwd(), explicit)
  }

  const dbUrl = process.env.DATABASE_URL?.trim()
  if (dbUrl && dbUrl.startsWith('file:')) {
    const filePart = dbUrl.slice('file:'.length)
    // Доверяем только абсолютным путям — это смонтированный постоянный том на проде.
    // Относительный `file:./dev.db` — локальный/дев-кейс, для него остаётся `.data` в проекте.
    if (filePart && path.isAbsolute(filePart)) {
      return path.join(path.dirname(filePart), 'app-data')
    }
  }

  return path.join(process.cwd(), '.data')
}

/** Абсолютный путь к каталогу рантайм-данных (персистентный на проде). */
export const RUNTIME_DATA_DIR = resolveRuntimeDataDir()

/** Путь к файлу/подпапке внутри каталога рантайм-данных. */
export function dataPath(...segments: string[]): string {
  return path.join(RUNTIME_DATA_DIR, ...segments)
}
