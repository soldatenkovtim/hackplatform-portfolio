import type { Competition } from '@/entities/competition/types'

export type CompetitionDesignWorkflow = 'none' | 'with_designer' | 'designer_done'

/** Поля изображений — единственное, что может менять дизайнер. */
export const DESIGNER_EDITABLE_COMPETITION_FIELDS = [
  'heroMobileImageUrl',
  'heroDesktopImageUrl',
  'imageUrl',
  'featuredCardImageUrl',
  'homepageMobileImageUrl',
  'homepageDesktopImageUrl',
  'profileMobileImageUrl',
  'profileDesktopImageUrl',
  'iconUrl',
  'imageAdjustments',
  'status',
  'previewToken',
  'designWorkflow',
  'designerSubmittedAt',
] as const

export type DesignerEditableField = (typeof DESIGNER_EDITABLE_COMPETITION_FIELDS)[number]

const PUBLISH_STATUSES = new Set(['open', 'upcoming', 'reviewing', 'closed'])

export function pickDesignerCompetitionPatch(
  body: Record<string, unknown>,
  options?: { returnToAdmin?: boolean },
): Partial<Competition> {
  const patch: Record<string, unknown> = {}
  for (const key of DESIGNER_EDITABLE_COMPETITION_FIELDS) {
    if (key in body) patch[key] = body[key]
  }
  if (options?.returnToAdmin) {
    delete patch.status
    delete patch.previewToken
  } else if (patch.status && PUBLISH_STATUSES.has(String(patch.status))) {
    delete patch.status
  }
  return patch as Partial<Competition>
}

export function canDesignerEditCompetition(
  competition: Pick<Competition, 'designWorkflow' | 'assignedDesignerId'>,
  designerAdminId: string,
): boolean {
  return (
    competition.designWorkflow === 'with_designer' &&
    competition.assignedDesignerId === designerAdminId
  )
}

/** Админ может опубликовать: черновик, предпросмотр на проде or возврат макетов от дизайнера. */
export function adminCanPublishCompetition(
  competition?: Pick<Competition, 'status' | 'designWorkflow'>,
  savedAsPreview?: boolean,
): boolean {
  return Boolean(
    savedAsPreview ||
      competition?.status === 'preview' ||
      competition?.status === 'draft' ||
      competition?.designWorkflow === 'designer_done',
  )
}

export function designWorkflowLabel(workflow?: CompetitionDesignWorkflow): string {
  switch (workflow) {
    case 'with_designer':
      return 'У дизайнера'
    case 'designer_done':
      return 'Дизайн готов'
    default:
      return '—'
  }
}
