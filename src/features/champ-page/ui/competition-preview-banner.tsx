'use client'

import Link from 'next/link'
import {
  buildCompetitionPlacementsPreviewUrl,
  buildCompetitionPreviewUrl,
} from '@/shared/lib/competition-preview'
import type { Competition } from '@/entities/competition/types'

export function CompetitionPreviewBanner({ competition }: { competition: Competition }) {
  if (competition.status !== 'preview') return null

  const placementsUrl = buildCompetitionPlacementsPreviewUrl(competition)
  const competitionUrl = buildCompetitionPreviewUrl(competition)

  return (
    <div
      className="sticky top-0 z-[100] border-b border-amber-500/40 px-4 py-2.5 text-center text-sm"
      style={{ backgroundColor: 'rgba(120, 53, 15, 0.92)', color: '#fef3c7' }}
    >
      <span className="font-medium">Preview</span>
      <span className="text-amber-100/80"> — competition not published. </span>
      <Link href={competitionUrl} className="underline font-medium text-amber-50">
        Competition page
      </Link>
      <span className="text-amber-100/80"> · </span>
      <Link href={placementsUrl} className="underline font-medium text-amber-50">
        All mockups
      </Link>
      <span className="text-amber-100/80"> · </span>
      <Link href="/competitions" className="underline font-medium text-amber-50">
        Competitions section
      </Link>
    </div>
  )
}
