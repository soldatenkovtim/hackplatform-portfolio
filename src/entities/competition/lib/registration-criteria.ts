import type {
  Competition,
  CompetitionRegistrationCriterion,
} from '../types'

export type RegistrationSelections = Record<string, string[]>

export function normalizeRegistrationSelections(
  raw: unknown,
): RegistrationSelections | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const result: RegistrationSelections = {}
  for (const [groupId, value] of Object.entries(raw)) {
    if (typeof groupId !== 'string' || !groupId.trim()) continue
    if (!Array.isArray(value)) continue
    const ids = value.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    if (ids.length > 0) result[groupId] = ids
  }
  return Object.keys(result).length > 0 ? result : null
}

export function validateRegistrationSelections(
  criteria: CompetitionRegistrationCriterion[] | undefined,
  selections: RegistrationSelections,
): string | null {
  if (!criteria?.length) {
    return Object.keys(selections).length > 0
      ? 'Критерии регистрации для этого соревнования не настроены'
      : null
  }

  let hasAny = false
  for (const group of criteria) {
    const chosen = selections[group.id] ?? []
    const validIds = new Set(group.options.map((o) => o.id))
    for (const id of chosen) {
      if (!validIds.has(id)) {
        return `Некорректный вариант в группе «${group.label}»`
      }
    }
    if (chosen.length > 0) hasAny = true
  }

  if (!hasAny) {
    return 'Выберите хотя бы один вариант'
  }

  return null
}

export function areSelectionsSuperset(
  base: RegistrationSelections,
  next: RegistrationSelections,
): boolean {
  for (const [groupId, baseIds] of Object.entries(base)) {
    if (baseIds.length === 0) continue
    const nextIds = new Set(next[groupId] ?? [])
    for (const optionId of baseIds) {
      if (!nextIds.has(optionId)) {
        return false
      }
    }
  }
  return true
}

export function getCompetitionRegistrationCriteria(
  competition: Competition,
): CompetitionRegistrationCriterion[] {
  return competition.registrationCriteria ?? []
}
