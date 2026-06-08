import type {
  Competition,
  CompetitionRating,
  CompetitionRatingCriterion,
} from '../types'

export const RATING_CRITERIA_MAX = 4

export type RatingCriterionPresetKey = 'championship' | 'tool' | 'tasks' | 'originality'

export const RATING_CRITERION_PRESETS: Record<
  RatingCriterionPresetKey,
  { label: string; leftLabel: string; rightLabel: string }
> = {
  championship: {
    label: 'Оценка чемпионата',
    leftLabel: 'Плохо',
    rightLabel: 'Отлично',
  },
  tool: {
    label: 'Оценка инструмента',
    leftLabel: 'Скудный',
    rightLabel: 'Интересный',
  },
  tasks: {
    label: 'Оценка задач',
    leftLabel: 'Не интересный',
    rightLabel: 'Увлекательный',
  },
  originality: {
    label: 'Оригинальность',
    leftLabel: 'Скучно',
    rightLabel: 'Креативно',
  },
}

const LEGACY_SCORE_KEYS: Record<string, keyof CompetitionRating> = {
  championship: 'hackathonRating',
  tool: 'toolsRating',
  tasks: 'tasksRating',
  originality: 'originalityRating',
}

export const DEFAULT_RATING_CRITERIA: CompetitionRatingCriterion[] = (
  Object.keys(RATING_CRITERION_PRESETS) as RatingCriterionPresetKey[]
).map((presetKey) => ({
  id: presetKey,
  presetKey,
  ...RATING_CRITERION_PRESETS[presetKey],
}))

export function getCompetitionRatingCriteria(
  competition: Pick<Competition, 'ratingCriteria'>,
): CompetitionRatingCriterion[] {
  const configured = competition.ratingCriteria?.filter((c) => c.label.trim())
  if (configured?.length) return configured
  return DEFAULT_RATING_CRITERIA
}

export function validateRatingCriteria(
  criteria: CompetitionRatingCriterion[],
): string | null {
  if (criteria.length > RATING_CRITERIA_MAX) {
    return `Можно добавить не более ${RATING_CRITERIA_MAX} пунктов оценки (без учёта «Свой комментарий»).`
  }
  if (criteria.length === 0) {
    return 'Добавьте хотя бы один пункт оценки.'
  }
  for (const c of criteria) {
    if (!c.label.trim()) {
      return 'У каждого пункта оценки должен быть заголовок.'
    }
  }
  const ids = criteria.map((c) => c.id)
  if (new Set(ids).size !== ids.length) {
    return 'Идентификаторы пунктов оценки должны быть уникальными.'
  }
  return null
}

export function sanitizeRatingCriteria(
  criteria: CompetitionRatingCriterion[],
): CompetitionRatingCriterion[] {
  return criteria
    .filter((c) => c.label.trim())
    .slice(0, RATING_CRITERIA_MAX)
    .map((c) => ({
      id: c.id.trim(),
      label: c.label.trim(),
      presetKey: c.presetKey,
      leftLabel: c.leftLabel?.trim() || 'Плохо',
      rightLabel: c.rightLabel?.trim() || 'Отлично',
    }))
}

/** Внутреннее хранение: 0–100. Отображение: шкала 5 (моб.) или 10 (ПК). */
export function scoreToDisplayValue(score0to100: number, maxScale: 5 | 10): number {
  const clamped = Math.max(0, Math.min(100, score0to100))
  return Math.round((clamped / 100) * maxScale * 10) / 10
}

export function displayValueToScore(displayValue: number, maxScale: 5 | 10): number {
  const clamped = Math.max(0, Math.min(maxScale, displayValue))
  return Math.round((clamped / maxScale) * 100)
}

export function normalizeRatingScores(
  rating: CompetitionRating,
  criteria: CompetitionRatingCriterion[],
): Record<string, number> {
  if (rating.scores && Object.keys(rating.scores).length > 0) {
    return rating.scores
  }

  const legacy = rating as CompetitionRating & {
    hackathonRating?: number
    toolsRating?: number
    tasksRating?: number
    originalityRating?: number
  }

  const scores: Record<string, number> = {}
  for (const criterion of criteria) {
    const legacyKey = criterion.presetKey
      ? LEGACY_SCORE_KEYS[criterion.presetKey]
      : undefined
    const legacyValue =
      legacyKey && typeof legacy[legacyKey] === 'number' ? legacy[legacyKey] : undefined
    if (legacyValue !== undefined) {
      scores[criterion.id] = legacyValue
    }
  }
  return scores
}

/** NPS по среднему баллу участника (0–10): промоутеры 9–10, детракторы 0–6. */
export function calculateCompetitionNps(
  ratings: CompetitionRating[],
  criteria: CompetitionRatingCriterion[],
): number {
  if (ratings.length === 0) return 0

  const scores10 = ratings
    .map((r) => {
      const normalized = normalizeRatingScores(r, criteria)
      const values = criteria
        .map((c) => normalized[c.id])
        .filter((v): v is number => typeof v === 'number')
      if (values.length === 0) return null
      const avg100 = values.reduce((s, v) => s + v, 0) / values.length
      return avg100 / 10
    })
    .filter((v): v is number => v !== null)

  if (scores10.length === 0) return 0

  const promoters = scores10.filter((s) => s >= 9).length
  const detractors = scores10.filter((s) => s <= 6).length
  const nps = ((promoters - detractors) / scores10.length) * 100
  return Math.round(nps * 10) / 10
}

export function getParticipantScoreOn10Scale(
  rating: CompetitionRating,
  criteria: CompetitionRatingCriterion[],
): number | null {
  const normalized = normalizeRatingScores(rating, criteria)
  const values = criteria
    .map((c) => normalized[c.id])
    .filter((v): v is number => typeof v === 'number')
  if (values.length === 0) return null
  const avg100 = values.reduce((s, v) => s + v, 0) / values.length
  return Math.round((avg100 / 10) * 10) / 10
}

export function getCriterionAverages(
  ratings: CompetitionRating[],
  criteria: CompetitionRatingCriterion[],
): Record<string, number> {
  const result: Record<string, number> = {}
  for (const criterion of criteria) {
    const values = ratings
      .map((r) => normalizeRatingScores(r, criteria)[criterion.id])
      .filter((v): v is number => typeof v === 'number')
    if (values.length === 0) {
      result[criterion.id] = 0
      continue
    }
    result[criterion.id] =
      Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10
  }
  return result
}
