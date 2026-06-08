import type { Competition, CompetitionStatus } from '@/entities/competition/types'

export type CompetitionPreviewStatus = 'preview'

export function isPreviewStatus(status: string): boolean {
  return status === 'preview'
}

export function generatePreviewToken(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, '')
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`
}

export function canAccessCompetitionPreview(
  competition: Pick<Competition, 'status' | 'previewToken'>,
  previewToken: string | null | undefined,
): boolean {
  if (!isPreviewStatus(competition.status)) return false
  if (!previewToken || !competition.previewToken) return false
  return previewToken === competition.previewToken
}

/** Публичные списки и карточки — без черновиков и превью. */
export function isPublicCompetitionListing(competition: {
  status: CompetitionStatus | string
}): boolean {
  return competition.status !== 'draft' && competition.status !== 'preview'
}

export function buildCompetitionPreviewUrl(
  competition: Pick<Competition, 'id' | 'slug' | 'previewToken'>,
  basePath = '',
): string {
  const slug = competition.slug?.trim() || competition.id
  const token = competition.previewToken ?? ''
  const prefix = basePath.replace(/\/$/, '')
  return `${prefix}/competitions/${slug}?preview=${encodeURIComponent(token)}`
}

export function buildCompetitionPlacementsPreviewUrl(
  competition: Pick<Competition, 'id' | 'previewToken'>,
  basePath = '',
): string {
  const prefix = basePath.replace(/\/$/, '')
  const token = competition.previewToken ?? ''
  return `${prefix}/competitions/preview/${competition.id}?preview=${encodeURIComponent(token)}`
}
