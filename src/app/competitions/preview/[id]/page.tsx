'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import type { Competition } from '@/entities/competition/types'
import { CompetitionPlacementMockups } from '@/widgets/admin/competition-placement-mockups'
import {
  buildCompetitionPreviewUrl,
  canAccessCompetitionPreview,
} from '@/shared/lib/competition-preview'
import { getCompetitionPath } from '@/entities/competition/lib/competition-slug'

export default function CompetitionPlacementsPreviewPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const rawId = params?.id
  const competitionId = (Array.isArray(rawId) ? rawId[0] : rawId) ?? ''
  const previewToken = searchParams?.get('preview') ?? null

  const [competition, setCompetition] = useState<Competition | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!competitionId) return
    const qs = previewToken ? `?preview=${encodeURIComponent(previewToken)}` : ''
    void fetch(`/api/competitions/${encodeURIComponent(competitionId)}${qs}`)
      .then(async (res) => {
        if (!res.ok) {
          setError('Competition unavailable. Check the preview link.')
          return
        }
        const data = (await res.json()) as Competition
        if (!canAccessCompetitionPreview(data, previewToken) && data.status === 'preview') {
          setError('Invalid preview token.')
          return
        }
        setCompetition(data)
      })
      .catch(() => setError('Loading error'))
  }, [competitionId, previewToken])

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-white/70">{error}</p>
        <Link href="/admin/bug-bounty?section=competitions" className="text-[#ebebf2] underline">
          Back to admin
        </Link>
      </div>
    )
  }

  if (!competition) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-white/70">Loading mockups…</p>
      </div>
    )
  }

  const pagePreviewUrl = buildCompetitionPreviewUrl(competition)

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <div className="sticky top-0 z-10 border-b border-amber-500/30 bg-amber-950/90 px-4 py-3 text-center text-sm text-amber-100">
        Preview mode — the competition is not visible to other users.{' '}
        <Link href={pagePreviewUrl} className="underline font-medium">
          Open competition page
        </Link>
        <span> · </span>
        <Link href="/competitions" className="underline font-medium">
          To Competitions
        </Link>
        <span> · </span>
        <Link href="/" className="underline font-medium">
          To homepage
        </Link>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 space-y-12">
        <header>
          <h1 className="text-2xl font-semibold mb-2">{competition.title}</h1>
          <p className="text-white/55 text-sm">
            All key placements where uploaded images appear. After review, click Publish in the admin panel.
          </p>
          <p className="mt-2 text-xs text-white/40">
            Public URL after publishing: {getCompetitionPath(competition)}
          </p>
        </header>

        <CompetitionPlacementMockups competition={competition} />
      </div>
    </div>
  )
}
