import { Competition } from '@/entities/competition'
import { findCompetitionBySlugOrId } from '@/entities/competition/lib/competition-slug'
import {
  LEGACY_SHOWCASE_ID,
  MANUAL_ALGO_TRADING_ID,
} from '@/entities/competition/model/manual-algo-trading'

export function isShowcaseCompetitionId(id: string): boolean {
  return id === LEGACY_SHOWCASE_ID || id === MANUAL_ALGO_TRADING_ID
}

export async function fetchCompetitionById(
  param: string,
  options?: { previewToken?: string | null },
): Promise<Competition | null> {
  const raw = param.trim()
  const resolvedLegacy =
    raw === LEGACY_SHOWCASE_ID ? MANUAL_ALGO_TRADING_ID : raw
  const lookup = resolvedLegacy || raw

  try {
    const qs = options?.previewToken
      ? `?preview=${encodeURIComponent(options.previewToken)}`
      : ''
    const response = await fetch(`/api/competitions/${encodeURIComponent(lookup)}${qs}`)
    if (response.ok) {
      return (await response.json()) as Competition
    }

    const listRes = await fetch('/api/competitions')
    if (!listRes.ok) return null
    const competitions: Competition[] = await listRes.json()
    return (
      findCompetitionBySlugOrId(competitions, resolvedLegacy) ??
      findCompetitionBySlugOrId(competitions, raw) ??
      null
    )
  } catch {
    return null
  }
}
