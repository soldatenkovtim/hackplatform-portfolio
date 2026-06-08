import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'
import type { CompetitionRegistrationCriterion } from '@/entities/competition/types'

const CATEGORIES_FILE = dataPath('rating-categories.json')
const MARKET_FILTER_FILE = dataPath('market-filter.json')

export interface RatingCategory {
  id: string
  label: string
  themes: string[]
  order: number
  active: boolean
  /** ID competitions-источника (если синхронизировано из критериев регистрации) */
  sourceCompetitionId?: string
}

export interface MarketFilterOption {
  id: string
  label: string
}

export interface MarketFilterConfig {
  criterionGroupId: string
  competitionId: string
  options: MarketFilterOption[]
}

const DEFAULT_CATEGORIES: RatingCategory[] = []

function ensureDataDir() {
  const dir = path.dirname(CATEGORIES_FILE)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

export function loadRatingCategories(): RatingCategory[] {
  try {
    if (fs.existsSync(CATEGORIES_FILE)) {
      const raw = fs.readFileSync(CATEGORIES_FILE, 'utf-8')
      const parsed = JSON.parse(raw) as RatingCategory[]
      return parsed.sort((a, b) => a.order - b.order)
    }
  } catch (error) {
    console.error('[rating-categories] load error:', error)
  }
  return DEFAULT_CATEGORIES
}

export function loadActiveRatingCategories(): RatingCategory[] {
  return loadRatingCategories().filter((c) => c.active)
}

export function saveRatingCategories(categories: RatingCategory[]): void {
  ensureDataDir()
  fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(categories, null, 2), 'utf-8')
}

export function addRatingCategory(category: Omit<RatingCategory, 'order'>): RatingCategory[] {
  const categories = loadRatingCategories()
  const maxOrder = categories.reduce((max, c) => Math.max(max, c.order), -1)
  categories.push({ ...category, order: maxOrder + 1 })
  saveRatingCategories(categories)
  return categories
}

export function updateRatingCategory(id: string, updates: Partial<Omit<RatingCategory, 'id'>>): RatingCategory[] {
  const categories = loadRatingCategories()
  const idx = categories.findIndex((c) => c.id === id)
  if (idx === -1) throw new Error(`Category ${id} not found`)
  categories[idx] = { ...categories[idx], ...updates }
  saveRatingCategories(categories)
  return categories
}

export function deleteRatingCategory(id: string): RatingCategory[] {
  let categories = loadRatingCategories()
  categories = categories.filter((c) => c.id !== id)
  saveRatingCategories(categories)
  return categories
}

export function reorderRatingCategories(orderedIds: string[]): RatingCategory[] {
  const categories = loadRatingCategories()
  const byId = Object.fromEntries(categories.map((c) => [c.id, c]))
  const reordered: RatingCategory[] = []
  orderedIds.forEach((id, idx) => {
    if (byId[id]) {
      reordered.push({ ...byId[id], order: idx })
      delete byId[id]
    }
  })
  Object.values(byId).forEach((c, idx) => {
    reordered.push({ ...c, order: reordered.length + idx })
  })
  saveRatingCategories(reordered)
  return reordered
}

// ── Market filter ──

export function loadMarketFilter(): MarketFilterConfig | null {
  try {
    if (fs.existsSync(MARKET_FILTER_FILE)) {
      const raw = fs.readFileSync(MARKET_FILTER_FILE, 'utf-8')
      return JSON.parse(raw) as MarketFilterConfig
    }
  } catch (error) {
    console.error('[market-filter] load error:', error)
  }
  return null
}

export function saveMarketFilter(config: MarketFilterConfig | null): void {
  ensureDataDir()
  if (config === null) {
    if (fs.existsSync(MARKET_FILTER_FILE)) fs.unlinkSync(MARKET_FILTER_FILE)
    return
  }
  fs.writeFileSync(MARKET_FILTER_FILE, JSON.stringify(config, null, 2), 'utf-8')
}

// ── Sync from competition registration criteria ──

/**
 * При сохранении P/L-competitions вызывать эту функцию.
 * Она обновляет глобальные категории рейтинга и market-фильтр
 * на основе критериев регистрации, помеченных isRatingCategory / isMarketFilter.
 */
export function syncRatingFromCompetitionCriteria(
  competitionId: string,
  criteria: CompetitionRegistrationCriterion[] | undefined,
): void {
  const groups = criteria ?? []

  // 1. Sync rating categories — полная замена на актуальные из competitions
  const ratingGroups = groups.filter((g) => g.isRatingCategory)

  const newCategories: RatingCategory[] = []
  for (const group of ratingGroups) {
    for (const option of group.options) {
      if (!option.label.trim()) continue
      newCategories.push({
        id: option.id,
        label: option.ratingLabel?.trim() || option.label,
        themes: [],
        order: newCategories.length,
        active: true,
        sourceCompetitionId: competitionId,
      })
    }
  }

  saveRatingCategories(newCategories)

  // 2. Sync market filter
  const marketGroup = groups.find((g) => g.isMarketFilter)
  if (marketGroup) {
    saveMarketFilter({
      criterionGroupId: marketGroup.id,
      competitionId,
      options: marketGroup.options
        .filter((o) => o.label.trim())
        .map((o) => ({ id: o.id, label: o.ratingLabel?.trim() || o.label })),
    })
  }
}
