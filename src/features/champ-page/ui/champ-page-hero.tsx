'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Competition } from '@/entities/competition'
import { isTradingCompetition } from '@/entities/competition/lib/competition-format'
import { getCompetitionRegistrationCriteria } from '@/entities/competition/lib/registration-criteria'
import type { RegistrationSelections } from '@/entities/competition/lib/registration-criteria'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { HeroDotTexture } from '@/shared/ui/hero-dot-texture'
import { PLATFORM_GRADIENT_BTN } from '@/features/bug-bounty/ui/bug-bounty-brand-scope'
import { CompetitionAdjustedImage } from '@/entities/competition/ui/competition-adjusted-image'
import { getChampHeroContent, getChampHeroDesktopImageUrl } from '../model/champ-page-content'
import { ChampPageHeroMobile } from './champ-page-hero-mobile'
import { RegistrationSuccessModal } from './registration-success-modal'
import {
  TradingRegistrationForm,
  emptyRegistrationSelections,
} from './trading-registration-form'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const GRADIENT_BTN =
  'linear-gradient(-24.5deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)'

interface ChampPageHeroProps {
  competition: Competition
  onRegistered?: () => void
  onRequestRating?: () => void
  /** Синхронизация с родителем после отправки оценки */
  hasRated?: boolean
  /** Мобилка: экран «Настрой соревнование под себя» */
  onRegistrationModeChange?: (active: boolean) => void
}

export function ChampPageHero({
  competition,
  onRegistered,
  onRequestRating,
  hasRated: hasRatedProp,
  onRegistrationModeChange,
}: ChampPageHeroProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const hero = getChampHeroContent(competition)
  const heroImageUrl = getChampHeroDesktopImageUrl(competition)
  const trading = isTradingCompetition(competition)
  const criteria = useMemo(
    () => getCompetitionRegistrationCriteria(competition),
    [competition],
  )

  const [isParticipating, setIsParticipating] = useState(false)
  const [hasRated, setHasRated] = useState(false)
  const [showRegistration, setShowRegistration] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registerError, setRegisterError] = useState('')
  const [isEditMode, setIsEditMode] = useState(false)
  const [selections, setSelections] = useState<RegistrationSelections>(() =>
    emptyRegistrationSelections(criteria),
  )
  const [immutableSelections, setImmutableSelections] = useState<RegistrationSelections>({})

  const hasSelection = useMemo(
    () => Object.values(selections).every((ids) => ids.length > 0),
    [selections],
  )

  const loadParticipation = useCallback(async () => {
    if (status !== 'authenticated' || !session?.user) return
    try {
      const res = await fetch(`/api/competitions/${competition.id}/participate`)
      if (!res.ok) return
      const data = (await res.json()) as {
        isParticipating?: boolean
        hasRated?: boolean
        registrationSelections?: RegistrationSelections | null
      }
      const participation = Boolean(data.isParticipating)
      setIsParticipating(participation)
      setHasRated(Boolean(data.hasRated))
      if (participation && data.registrationSelections) {
        setImmutableSelections(data.registrationSelections)
        setSelections(data.registrationSelections)
      } else {
        setImmutableSelections({})
        setSelections(emptyRegistrationSelections(criteria))
      }
    } catch {
      /* ignore */
    }
  }, [competition.id, criteria, session?.user, status])

  useEffect(() => {
    void loadParticipation()
  }, [loadParticipation])

  useEffect(() => {
    if (hasRatedProp !== undefined) {
      setHasRated(hasRatedProp)
    }
  }, [hasRatedProp])

  const handleParticipate = async () => {
    if (status === 'loading') return

    const callbackPath = `/competitions/${competition.slug?.trim() || competition.id}`

    if (status !== 'authenticated' || !session?.user) {
      router.push(`/auth?callbackUrl=${encodeURIComponent(callbackPath)}`)
      return
    }

    if (trading) {
      if (isParticipating) {
        if (!hasRated) onRequestRating?.()
        return
      }

      setIsSubmitting(true)
      setRegisterError('')
      try {
        const res = await fetch(`/api/competitions/${competition.id}/participate`, {
          method: 'POST',
        })
        const data = (await res.json()) as {
          error?: string
          registrationSelections?: RegistrationSelections
        }
        if (!res.ok) {
          const message = data.error ?? 'Registration failed'
          setRegisterError(message)
          alert(message)
          return
        }

        if (data.registrationSelections) {
          setImmutableSelections(data.registrationSelections)
          setSelections(data.registrationSelections)
        } else {
          setImmutableSelections({})
          setSelections(emptyRegistrationSelections(criteria))
        }

        setIsParticipating(true)
        setShowSuccess(true)
        onRegistered?.()
      } catch {
        const message = 'Failed to register for the competition'
        setRegisterError(message)
        alert(message)
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    router.push(`/competitions/${competition.id}/workspace`)
  }

  const handleRegistrationSubmit = async () => {
    setIsSubmitting(true)
    setRegisterError('')
    try {
      const res = await fetch(`/api/competitions/${competition.id}/participate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selections }),
      })
      const data = (await res.json()) as {
        error?: string
        registrationSelections?: RegistrationSelections
      }
      if (!res.ok) {
        setRegisterError(data.error ?? 'Registration failed')
        return
      }
      if (data.registrationSelections) {
        setImmutableSelections(data.registrationSelections)
        setSelections(data.registrationSelections)
      }
      setIsParticipating(true)
      setShowRegistration(false)
      setIsEditMode(false)
      if (!isEditMode) {
        setShowSuccess(true)
      }
      onRegistered?.()
    } catch {
      setRegisterError('Failed to register for the competition')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSuccessClose = () => {
    setShowSuccess(false)
  }

  const handleEditProfile = () => {
    if (!trading || !isParticipating) return
    setRegisterError('')
    setIsEditMode(true)
    setSelections(immutableSelections)
    setShowRegistration(true)
  }

  const ctaLabel = isParticipating
    ? hasRated
      ? 'You are participating'
      : 'Rate competition'
    : 'Participate'

  const isRegistrationMode = Boolean(showRegistration && trading && criteria.length > 0)
  const hasAddedSelection = useMemo(() => {
    if (!isEditMode) return hasSelection
    return Object.entries(selections).some(([groupId, selected]) => {
      const immutable = new Set(immutableSelections[groupId] ?? [])
      return selected.some((id) => !immutable.has(id))
    })
  }, [hasSelection, immutableSelections, isEditMode, selections])

  useEffect(() => {
    onRegistrationModeChange?.(isRegistrationMode)
  }, [isRegistrationMode, onRegistrationModeChange])

  return (
    <>
      <ChampPageHeroMobile
        competition={competition}
        criteria={criteria}
        isRegistrationMode={isRegistrationMode}
        isEditMode={isEditMode}
        isParticipating={isParticipating}
        hasRated={hasRated}
        isSubmitting={isSubmitting}
        registerError={registerError}
        selections={selections}
        hasSelection={hasSelection}
        ctaLabel={ctaLabel}
        ctaJoined={(isParticipating && hasRated) || isSubmitting}
        onParticipate={() => void handleParticipate()}
        onRegistrationSubmit={() => void handleRegistrationSubmit()}
        onCloseRegistration={() => setShowRegistration(false)}
        onSelectionsChange={setSelections}
        onEditProfile={trading && isParticipating ? handleEditProfile : undefined}
      />

      <RegistrationSuccessModal isOpen={showSuccess} onClose={handleSuccessClose} />

      <section className="champ-hero champ-hero--desktop" data-node-id="2182:45404">
      <div className="champ-hero-gradient" aria-hidden />
      <div className="champ-hero-bg" aria-hidden>
        <CompetitionAdjustedImage
          src={heroImageUrl}
          slot="heroDesktop"
          adjustments={competition.imageAdjustments}
          wrap={false}
          imgClassName="champ-hero-bg-img"
        />
      </div>

      <div
        className={`champ-hero-inner ${showRegistration && trading && criteria.length > 0 ? 'champ-hero-inner--registration' : ''}`}
      >
        <div
          className={`champ-hero-content ${showRegistration && trading && criteria.length > 0 ? 'champ-hero-content--registration' : ''}`}
        >
          {showRegistration && trading && criteria.length > 0 ? (
            <TradingRegistrationForm
              criteria={criteria}
              selections={selections}
              immutableSelections={isEditMode ? immutableSelections : undefined}
              showCategoryLabels={isEditMode}
              onSelectionsChange={setSelections}
              errorMessage={registerError}
            />
          ) : (
            <>
              <div className="champ-text-block">
                <h1 className={`champ-title ${interTight.className}`}>{hero.title}</h1>
                <p className="champ-subtitle">{hero.subtitle}</p>

                <div className="champ-meta">
                  <div className="champ-meta-item">
                    <img src="/new-icons/clock-filled.svg" alt="" className="champ-meta-icon" />
                    <span>{hero.daysLeftLabel}</span>
                  </div>
                  <div className="champ-meta-item">
                    <img src="/new-icons/person-filled.svg" alt="" className="champ-meta-icon" />
                    <span>{hero.organizerLabel}</span>
                  </div>
                  {hero.prizeLabel ? (
                    <div className="champ-meta-item">
                      <img src="/new-icons/ruble-circle.svg" alt="" className="champ-meta-icon" />
                      <span>{hero.prizeLabel}</span>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="champ-cta-row">
                <button
                  type="button"
                  className={`champ-cta ${isParticipating && hasRated ? 'champ-cta--joined' : ''}`}
                  onClick={() => void handleParticipate()}
                  disabled={(isParticipating && hasRated) || isSubmitting}
                  data-node-id="2182:45422"
                >
                  <span className="champ-cta-text">{ctaLabel}</span>
                </button>
                {trading && isParticipating && criteria.length > 0 ? (
                  <button
                    type="button"
                    className="champ-cta-secondary"
                    onClick={handleEditProfile}
                    data-node-id="2627:18069"
                  >
                    Add category
                  </button>
                ) : null}
              </div>
            </>
          )}
        </div>

        {showRegistration && trading && criteria.length > 0 ? (
          <div className="champ-reg-actions">
            <button
              type="button"
              className="champ-reg-actions-back"
              onClick={() => {
                setShowRegistration(false)
                setIsEditMode(false)
              }}
              disabled={isSubmitting}
            >
              Back
            </button>
            <button
              type="button"
              className="champ-reg-actions-submit"
              onClick={() => void handleRegistrationSubmit()}
              disabled={isSubmitting || !hasAddedSelection}
            >
              {isSubmitting ? 'Submitting…' : 'Send'}
            </button>
          </div>
        ) : null}
      </div>

      <style jsx>{`
        .champ-hero {
          position: relative;
          width: 100%;
          min-height: 600px;
          background-color: #000;
          overflow: hidden;
        }

        .champ-hero-gradient {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          background: radial-gradient(
            ellipse 144% 48% at 100% 50%,
            rgba(120, 33, 78, 0.2) 0%,
            rgba(90, 25, 58, 0.15) 26%,
            rgba(30, 8, 19, 0.12) 65%,
            rgba(0, 0, 0, 0.2) 100%
          );
        }

        .champ-hero-bg {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
          z-index: 1;
        }

        .champ-hero-bg-img {
          position: absolute;
          width: 104.04%;
          height: 99.96%;
          left: 0;
          top: 0.02%;
          max-width: none;
          object-fit: cover;
        }

        .champ-hero-inner {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-height: 600px;
          padding: 172px 40px 40px 40px;
          box-sizing: border-box;
        }

        .champ-hero-content {
          display: flex;
          flex-direction: column;
          gap: 50px;
          align-items: flex-start;
          max-width: 697px;
          width: 100%;
          transform: translateY(-64px);
        }

        .champ-text-block {
          display: flex;
          flex-direction: column;
          gap: 24px;
          width: 100%;
        }

        .champ-title {
          margin: 0;
          color: #fff;
          font-size: 36px;
          font-weight: 400;
          line-height: 40px;
          letter-spacing: -0.72px;
          word-break: break-word;
        }

        .champ-subtitle {
          margin: 0;
          max-width: 515px;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-style: normal;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
        }

        .champ-meta {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .champ-meta-item {
          display: flex;
          align-items: center;
          gap: 10px;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
          white-space: nowrap;
        }

        :global(.champ-meta-icon) {
          width: 26px;
          height: 26px;
          flex-shrink: 0;
        }

        .champ-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          min-width: 178px;
          width: auto;
          height: 56px;
          padding: 16px 24px;
          border: none;
          border-radius: 8px;
          background: ${GRADIENT_BTN};
          color: #fff;
          cursor: pointer;
          flex-shrink: 0;
          transition: opacity 0.2s ease;
        }

        .champ-cta-row {
          display: flex;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
        }

        .champ-cta-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          min-width: 178px;
          height: 56px;
          padding: 16px 24px;
          border: none;
          border-radius: 8px;
          background: #fff;
          color: #1a1a1f;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          transition: opacity 0.2s ease;
        }

        .champ-cta--joined {
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(128, 31, 219, 0.35);
          cursor: default;
        }

        .champ-cta-text {
          display: block;
          padding: 0 8px;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          text-align: center;
          white-space: nowrap;
        }

        .champ-cta:hover:not(:disabled) {
          opacity: 0.92;
        }

        .champ-cta-secondary:hover {
          opacity: 0.9;
        }

        .champ-cta:disabled {
          opacity: 0.85;
        }

        .champ-hero-content--registration {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          max-width: 720px;
          width: 100%;
          gap: 0;
          min-height: 340px;
        }

        .champ-reg-actions {
          position: absolute;
          bottom: 70px;
          left: 40px;
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
          margin: 0;
          z-index: 3;
        }

        .champ-reg-actions-back,
        .champ-reg-actions-submit {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 154px;
          height: 56px;
          padding: 16px 24px;
          border: none;
          border-radius: 8px;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          transition: opacity 0.2s ease;
        }

        .champ-reg-actions-back {
          background: #fff;
          color: #1a1a1f;
        }

        .champ-reg-actions-submit {
          background: ${GRADIENT_BTN};
          color: #fff;
        }

        .champ-reg-actions-back:disabled,
        .champ-reg-actions-submit:disabled {
          opacity: 0.5;
          cursor: default;
        }

        @media (min-width: 768px) {
          .champ-hero {
            min-height: 852px;
          }

          .champ-hero-inner {
            min-height: 852px;
            padding: 192px 40px 40px max(40px, (100% - 1130px) / 2);
          }

          .champ-hero-content {
            transform: translateY(-88px);
          }

          .champ-title {
            font-size: 52px;
            line-height: 56px;
            letter-spacing: -1.04px;
          }

          .champ-meta {
            gap: 6px;
          }

          .champ-reg-actions {
            left: max(40px, (100% - 1130px) / 2);
          }
        }

        @media (max-width: 767px) {
          .champ-meta-item {
            white-space: normal;
            flex-wrap: wrap;
          }

          .champ-reg-actions {
            flex-direction: column;
            left: 24px;
            right: 24px;
            bottom: 40px;
          }

          .champ-reg-actions-back,
          .champ-reg-actions-submit {
            width: 100%;
          }
        }
        @media (max-width: 767px) {
          .champ-hero--desktop {
            display: none !important;
          }
        }
      `}</style>
    </section>
    </>
  )
}
