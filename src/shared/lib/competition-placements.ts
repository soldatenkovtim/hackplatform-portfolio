import type { Competition, CompetitionCategory } from '@/entities/competition/types'

const FALLBACK_CATEGORY: CompetitionCategory = 'product'

/**
 * На сайте только одно «избранное» и одна карточка на главной.
 * При назначении нового — снимаем флаги с остальных.
 */
export function applyExclusivePlacements(
  competitions: Competition[],
  targetId: string,
  opts: { featured?: boolean; showOnHomepage?: boolean },
): Competition[] {
  const setFeatured = opts.featured === true
  const setHomepage = opts.showOnHomepage === true

  return competitions.map((c) => {
    if (c.id === targetId) return c

    const patch: Partial<Competition> = {}

    if (setFeatured && c.category === 'featured') {
      patch.category = FALLBACK_CATEGORY
    }

    if (setHomepage && c.showOnHomepage) {
      patch.showOnHomepage = false
    }

    return Object.keys(patch).length > 0 ? { ...c, ...patch } : c
  })
}

export function findCurrentFeatured(
  competitions: Competition[],
  excludeId?: string,
): Competition | undefined {
  return competitions.find(
    (c) => c.category === 'featured' && (!excludeId || c.id !== excludeId),
  )
}

export function findCurrentHomepage(
  competitions: Competition[],
  excludeId?: string,
): Competition | undefined {
  return competitions.find(
    (c) => c.showOnHomepage && (!excludeId || c.id !== excludeId),
  )
}
