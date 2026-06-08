'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { getCompetitionPath } from '@/entities/competition/lib/competition-slug'
import { isTradingCompetition } from '@/entities/competition/lib/competition-format'
import { LEGACY_SHOWCASE_ID } from '@/entities/competition/model/manual-algo-trading'
import { Competition, CompetitionRatingModal } from '@/entities/competition'
import { getChampCountdownState } from '../model/champ-page-content'
import { fetchCompetitionById } from '../model/resolve-competition'
import { ChampPageCountdown } from './champ-page-countdown'
import { ChampPageDetailsBlock } from './champ-page-details-block'
import { ChampPageHero } from './champ-page-hero'
import { CompetitionPreviewBanner } from './competition-preview-banner'

export function CompetitionChampPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const previewToken = searchParams?.get('preview') ?? null
  const rawId = params?.id
  const competitionId = (Array.isArray(rawId) ? rawId[0] : rawId) ?? ''

  const [competition, setCompetition] = useState<Competition | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showRatingModal, setShowRatingModal] = useState(false)
  const [ratingSubmitted, setRatingSubmitted] = useState(false)
  const [isSubmittingRating, setIsSubmittingRating] = useState(false)
  const [isMobileRegistrationMode, setIsMobileRegistrationMode] = useState(false)
  const [credentialRefreshKey, setCredentialRefreshKey] = useState(0)
  const [nowMs, setNowMs] = useState<number | null>(null)

  useEffect(() => {
    const tick = () => setNowMs(Date.now())
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (competitionId === LEGACY_SHOWCASE_ID) {
      router.replace('/competitions/manual-algo-trading')
    }
  }, [competitionId, router])

  useEffect(() => {
    if (!competition) return
    const publicSlug = competition.slug?.trim() || competition.id
    if (competitionId !== publicSlug && competitionId === competition.id) {
      router.replace(getCompetitionPath(competition))
    }
  }, [competition, competitionId, router])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setIsLoading(true)
      const found = await fetchCompetitionById(competitionId, { previewToken })
      if (!cancelled) {
        setCompetition(found)
        setIsLoading(false)
      }
    }

    if (competitionId) {
      void load()
    } else {
      setIsLoading(false)
    }

    return () => {
      cancelled = true
    }
  }, [competitionId, previewToken])

  const checkRated = useCallback(async () => {
    if (!competition) return
    try {
      const res = await fetch(`/api/competitions/${competition.id}/participate`)
      if (!res.ok) return
      const data = (await res.json()) as { hasRated?: boolean }
      setRatingSubmitted(Boolean(data.hasRated))
    } catch {
      /* ignore */
    }
  }, [competition])

  // После регистрации счётчик участников инкрементится на бэке — перечитываем
  // соревнование, чтобы «Участников» в описании обновился (на мобилке и на ПК).
  const refreshCompetition = useCallback(async () => {
    if (!competitionId) return
    try {
      const found = await fetchCompetitionById(competitionId, { previewToken })
      if (found) setCompetition(found)
    } catch {
      /* ignore */
    }
  }, [competitionId, previewToken])

  useEffect(() => {
    void checkRated()
  }, [checkRated])

  const trading = competition ? isTradingCompetition(competition) : false

  const handleRatingSubmit = async (formData: {
    scores: Record<string, number>
    comment: string
  }) => {
    if (!competition) return

    setIsSubmittingRating(true)
    try {
      const response = await fetch(`/api/competitions/${competition.id}/ratings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const data = (await response.json()) as { error?: string }
        throw new Error(data.error ?? 'Error saving rating')
      }

      setRatingSubmitted(true)
      setShowRatingModal(false)
    } catch (error) {
      console.error('Error submitting rating:', error)
      alert(
        error instanceof Error
          ? error.message
          : 'Error saving rating. Please try again later.',
      )
    } finally {
      setIsSubmittingRating(false)
    }
  }

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: '#000' }}
      >
        <p className="text-white/72 font-inter text-[17px]">Loading...</p>
      </div>
    )
  }

  if (!competition) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-6 px-4"
        style={{ backgroundColor: '#000' }}
      >
        <p className="text-white/72 font-inter text-[17px]">Competition not found</p>
        <Link
          href="/competitions"
          className="text-[#ebebf2] font-inter text-[16px] hover:opacity-80"
        >
          ← Back to competitions
        </Link>
      </div>
    )
  }

  const countdown =
    nowMs !== null
      ? getChampCountdownState(competition, nowMs)
      : { showStart: false, showEnd: false }
  const showCountdown = countdown.showStart || countdown.showEnd

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#000' }}>
      <CompetitionPreviewBanner competition={competition} />
      <ChampPageHero
        competition={competition}
        hasRated={ratingSubmitted}
        onRegistered={() => {
          void checkRated()
          void refreshCompetition()
          setCredentialRefreshKey((k) => k + 1)
        }}
        onRequestRating={() => {
          if (!ratingSubmitted) setShowRatingModal(true)
        }}
        onRegistrationModeChange={setIsMobileRegistrationMode}
      />
      {!isMobileRegistrationMode ? (
        <ChampPageCountdown
          competition={competition}
          showStart={countdown.showStart}
          showEnd={countdown.showEnd}
        />
      ) : null}
      <ChampPageDetailsBlock
        competition={competition}
        hideOnMobile={isMobileRegistrationMode}
        countdownAbove={showCountdown && !isMobileRegistrationMode}
        credentialRefreshKey={credentialRefreshKey}
      />

      {trading && !ratingSubmitted ? (
        <CompetitionRatingModal
          competition={competition}
          isOpen={showRatingModal}
          onClose={() => setShowRatingModal(false)}
          onSubmit={handleRatingSubmit}
          isSubmitting={isSubmittingRating}
          mode="competition"
        />
      ) : null}
    </div>
  )
}
