import type { Competition } from '../types'
import { resolveCompetitionId } from '../model/manual-algo-trading'

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/

/** Зарезервированные сегменты под статические маршруты в /competitions */
export const RESERVED_COMPETITION_SLUGS = new Set([
  'promo',
  'partner',
  'discussions',
  'discussion',
  'workspace',
])

export function isValidCompetitionSlug(value: string): boolean {
  return (
    value.length >= 2 &&
    value.length <= 60 &&
    SLUG_RE.test(value) &&
    !RESERVED_COMPETITION_SLUGS.has(value)
  )
}

export function normalizeCompetitionSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

/** Публичный сегмент URL: slug или внутренний id */
export function getCompetitionPublicSlug(competition: Pick<Competition, 'id' | 'slug'>): string {
  const slug = competition.slug ? normalizeCompetitionSlug(competition.slug) : ''
  return slug && isValidCompetitionSlug(slug) ? slug : competition.id
}

export function getCompetitionPath(
  competition: Pick<Competition, 'id' | 'slug'>,
  subpath?: string,
): string {
  const base = `/competitions/${getCompetitionPublicSlug(competition)}`
  return subpath ? `${base}/${subpath.replace(/^\//, '')}` : base
}

export function findCompetitionBySlugOrId(
  competitions: Competition[],
  param: string,
): Competition | undefined {
  const raw = param.trim()
  const norm = normalizeCompetitionSlug(raw)
  return competitions.find(
    (c) =>
      c.id === raw ||
      (norm && c.slug && normalizeCompetitionSlug(c.slug) === norm),
  )
}

/** Внутренний id соревнования для API и хранилища (slug, legacy id или comp-id). */
export function resolveCompetitionStorageId(
  competitions: Competition[],
  param: string,
): string | null {
  const raw = param.trim()
  if (!raw) return null

  const legacyId = resolveCompetitionId(raw)
  const found =
    findCompetitionBySlugOrId(competitions, raw) ??
    findCompetitionBySlugOrId(competitions, legacyId) ??
    competitions.find((c) => c.id === legacyId || c.id === raw)

  return found?.id ?? null
}

export function isCompetitionSlugTaken(
  competitions: Competition[],
  slug: string,
  excludeId?: string,
): boolean {
  const norm = normalizeCompetitionSlug(slug)
  if (!norm) return false
  return competitions.some((c) => {
    if (excludeId && c.id === excludeId) return false
    const existing = c.slug ? normalizeCompetitionSlug(c.slug) : ''
    return existing === norm
  })
}

export function validateCompetitionSlugInput(
  competitions: Competition[],
  slugInput: string,
  excludeId?: string,
): { ok: true; slug: string } | { ok: false; error: string } {
  const slug = normalizeCompetitionSlug(slugInput)
  if (!slug) {
    return { ok: true, slug: '' }
  }
  if (!isValidCompetitionSlug(slug)) {
    return {
      ok: false,
      error: 'Ссылка: латиница, цифры и дефис, от 2 до 60 символов',
    }
  }
  if (isCompetitionSlugTaken(competitions, slug, excludeId)) {
    return { ok: false, error: 'Такая ссылка уже занята другим соревнованием' }
  }
  return { ok: true, slug }
}

/** Поля slug и главной из тела запроса админки с проверкой уникальности. */
export function pickCompetitionSlugFields(
  competitions: Competition[],
  body: { slug?: string; showOnHomepage?: boolean },
  excludeId?: string,
  existing?: Pick<Competition, 'slug' | 'showOnHomepage'>,
): { slug?: string; showOnHomepage: boolean; error?: string } {
  const slugInput =
    body.slug !== undefined ? String(body.slug) : (existing?.slug ?? '')
  const slugResult = validateCompetitionSlugInput(competitions, slugInput, excludeId)
  if (!slugResult.ok) {
    return {
      showOnHomepage:
        body.showOnHomepage !== undefined
          ? Boolean(body.showOnHomepage)
          : Boolean(existing?.showOnHomepage),
      error: slugResult.error,
    }
  }
  return {
    slug: slugResult.slug || undefined,
    showOnHomepage:
      body.showOnHomepage !== undefined
        ? Boolean(body.showOnHomepage)
        : Boolean(existing?.showOnHomepage),
  }
}
