import { prisma } from '@/shared/lib/db'

export const DEFAULT_BUG_BOUNTY_PRODUCT_SLUG = 'core-platform'

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/

export function isValidSlug(value: string): boolean {
  return value.length >= 2 && value.length <= 60 && SLUG_RE.test(value)
}

export function normalizeSlug(value: string): string {
  return value.trim().toLowerCase()
}

export type ResolvedProduct = {
  id: string
  slug: string
  name: string
  description: string | null
}

export type ResolvedSeason = {
  id: string
  productId: string
  slug: string
  name: string
  startsAt: Date
  endsAt: Date | null
}

export async function findProductBySlug(slug: string): Promise<ResolvedProduct | null> {
  const norm = normalizeSlug(slug)
  if (!isValidSlug(norm)) return null
  const row = await prisma.bugBountyProduct.findUnique({
    where: { slug: norm },
    select: { id: true, slug: true, name: true, description: true },
  })
  return row
}

/**
 * Active сезон продукта на момент `at`. Сезон активен, если `startsAt <= at` и
 * `endsAt IS NULL OR endsAt > at`. Если активных несколько (что админ может ненароком сделать
 * через перекрывающиеся даты) — выбирается последний по `startsAt`.
 *
 * Если активного сезона нет — возвращает null (participation в программе при этом возможно,
 * подача репортов — только при активном сезоне).
 */
export async function findActiveSeasonForProduct(
  productId: string,
  at: Date = new Date(),
): Promise<ResolvedSeason | null> {
  const seasons = await prisma.bugBountySeason.findMany({
    where: {
      productId,
      startsAt: { lte: at },
      OR: [{ endsAt: null }, { endsAt: { gt: at } }],
    },
    orderBy: { startsAt: 'desc' },
    take: 1,
  })
  return seasons[0] ?? null
}

const seasonSelect = {
  id: true,
  productId: true,
  slug: true,
  name: true,
  startsAt: true,
  endsAt: true,
} as const

/**
 * Сезон для записи participant при «Participate»: активный, иначе ближайший будущий,
 * иначе последний по дате старта. Подача багов по-прежнему только в активный сезон.
 */
export async function findSeasonForProductEnrollment(
  productId: string,
  at: Date = new Date(),
): Promise<ResolvedSeason | null> {
  const active = await findActiveSeasonForProduct(productId, at)
  if (active) return active

  const upcoming = await prisma.bugBountySeason.findFirst({
    where: { productId, startsAt: { gt: at } },
    orderBy: { startsAt: 'asc' },
    select: seasonSelect,
  })
  if (upcoming) return upcoming

  return prisma.bugBountySeason.findFirst({
    where: { productId },
    orderBy: { startsAt: 'desc' },
    select: seasonSelect,
  })
}

/**
 * Резолвит продукт + активный сезон по slug. Используется на пользовательских эндпоинтах,
 * где клиент шлёт productSlug, а сервер сам решает, в какой сезон писать репорт/membership.
 */
export async function resolveProductAndActiveSeason(
  slug: string | null | undefined,
  at: Date = new Date(),
): Promise<
  | { ok: true; product: ResolvedProduct; season: ResolvedSeason }
  | { ok: false; reason: 'PRODUCT_NOT_FOUND' | 'NO_ACTIVE_SEASON' }
> {
  const productSlug = slug && slug.trim().length > 0 ? slug : DEFAULT_BUG_BOUNTY_PRODUCT_SLUG
  const product = await findProductBySlug(productSlug)
  if (!product) {
    return { ok: false, reason: 'PRODUCT_NOT_FOUND' }
  }
  const season = await findActiveSeasonForProduct(product.id, at)
  if (!season) {
    return { ok: false, reason: 'NO_ACTIVE_SEASON' }
  }
  return { ok: true, product, season }
}

export function isSeasonActive(
  season: { startsAt: Date; endsAt: Date | null },
  at: Date = new Date(),
): boolean {
  if (season.startsAt.getTime() > at.getTime()) return false
  if (season.endsAt && season.endsAt.getTime() <= at.getTime()) return false
  return true
}

export type SeasonWindowError =
  | { code: 'INVALID_RANGE'; message: string }
  | { code: 'OVERLAP'; message: string; conflictingSeasonId: string; conflictingSeasonName: string }
  | {
      /**
       * Текущие даты делают сезон активным currently, новые — нет (закрытие задним числом
       * or старт в будущее). На уровне API это не запрещено, но требует явного `confirm: true`,
       * чтобы кликом не свернуть идущий чемпионат.
       */
      code: 'CONFIRM_REQUIRED'
      message: string
      currentReportsCount: number
      currentParticipantsCount: number
    }

export type SeasonWindowResult =
  | { ok: true; warnings: string[] }
  | { ok: false; error: SeasonWindowError }

type SeasonWindowInput = {
  productId: string
  /** Если редактируем существующий сезон — его id, чтобы не сравнивать с самим собой. */
  seasonId?: string | null
  startsAt: Date
  endsAt: Date | null
  /**
   * Если меняем тайминги уже существующего сезона — текущее окно, чтобы понять,
   * не «закрываем ли идущий сезон задним числом». null = создаём новый сезон.
   */
  currentWindow?: { startsAt: Date; endsAt: Date | null } | null
  /** Подтверждение root/продуктового админа на «опасное» изменение. */
  confirm?: boolean
  now?: Date
}

/**
 * Единая валидация окна сезона для POST/PATCH. Проверяет порядок дат, пересечения
 * с другими сезонами продукта и страхует от закрытия идущего чемпа одним кликом.
 *
 * Бизнес-инвариант: в один момент времени у продукта активен максимум один сезон.
 * Поэтому пересечения [startsAt, endsAt) запрещены наглухо — без них формула «активный
 * сезон» детерминирована, а админ не путается, в каком сезоне сидит ленд.
 */
export async function validateSeasonWindow(
  input: SeasonWindowInput,
): Promise<SeasonWindowResult> {
  const now = input.now ?? new Date()

  if (input.endsAt && input.endsAt.getTime() <= input.startsAt.getTime()) {
    return {
      ok: false,
      error: { code: 'INVALID_RANGE', message: 'Дата окончания должна быть позже даты старта' },
    }
  }

  const siblings = await prisma.bugBountySeason.findMany({
    where: { productId: input.productId, ...(input.seasonId ? { id: { not: input.seasonId } } : {}) },
    select: { id: true, name: true, startsAt: true, endsAt: true },
  })

  const newStart = input.startsAt.getTime()
  const newEndOrInf = input.endsAt ? input.endsAt.getTime() : Number.POSITIVE_INFINITY
  for (const s of siblings) {
    const sStart = s.startsAt.getTime()
    const sEndOrInf = s.endsAt ? s.endsAt.getTime() : Number.POSITIVE_INFINITY
    // Полуинтервалы [start, end). Перекрываются, если start1 < end2 && start2 < end1.
    if (newStart < sEndOrInf && sStart < newEndOrInf) {
      return {
        ok: false,
        error: {
          code: 'OVERLAP',
          message: `Даты пересекаются с сезоном «${s.name}». В один момент должен быть активен максимум один сезон.`,
          conflictingSeasonId: s.id,
          conflictingSeasonName: s.name,
        },
      }
    }
  }

  if (input.currentWindow && !input.confirm) {
    const wasActive = isSeasonActive(input.currentWindow, now)
    const willBeActive = isSeasonActive({ startsAt: input.startsAt, endsAt: input.endsAt }, now)
    if (wasActive && !willBeActive) {
      const counts = await prisma.bugBountySeason.findUnique({
        where: { id: input.seasonId ?? '' },
        select: { _count: { select: { reports: true, memberships: true } } },
      })
      return {
        ok: false,
        error: {
          code: 'CONFIRM_REQUIRED',
          message:
            'Эти даты закроют сезон, который currently идёт. Все participants потеряют активный сезон. Подтвердите действие.',
          currentReportsCount: counts?._count.reports ?? 0,
          currentParticipantsCount: counts?._count.memberships ?? 0,
        },
      }
    }
  }

  const warnings: string[] = []
  if (input.endsAt && input.endsAt.getTime() < now.getTime()) {
    warnings.push('Сезон стартует и заканчивается в прошлом — он сразу окажется в архиве.')
  }
  if (input.startsAt.getTime() > now.getTime()) {
    warnings.push('Сезон стартует в будущем. Until этой даты у продукта не будет активного сезона.')
  }

  return { ok: true, warnings }
}
