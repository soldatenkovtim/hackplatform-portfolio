'use client'

import { Inter_Tight } from '@/shared/lib/app-fonts'
import { cn } from '@/shared/lib/utils'
import type { Competition } from '@/entities/competition'
import type { CompetitionRegistrationCriterion } from '@/entities/competition/types'
import type { RegistrationSelections } from '@/entities/competition/lib/registration-criteria'
import { CompetitionAdjustedImage } from '@/entities/competition/ui/competition-adjusted-image'
import { getChampHeroContent, getChampHeroImageUrl } from '../model/champ-page-content'
import { ChampPageMobileMeta } from './champ-page-mobile-meta'
import { TradingRegistrationForm } from './trading-registration-form'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export interface ChampPageHeroMobileProps {
  competition: Competition
  criteria: CompetitionRegistrationCriterion[]
  isRegistrationMode: boolean
  isEditMode?: boolean
  isParticipating: boolean
  hasRated: boolean
  isSubmitting: boolean
  registerError: string
  selections: RegistrationSelections
  hasSelection: boolean
  ctaLabel: string
  ctaJoined: boolean
  onParticipate: () => void
  onRegistrationSubmit: () => void
  onCloseRegistration: () => void
  onSelectionsChange: (selections: RegistrationSelections) => void
  onEditProfile?: () => void
}

export function ChampPageHeroMobile({
  competition,
  criteria,
  isRegistrationMode,
  isEditMode = false,
  isParticipating,
  isSubmitting,
  registerError,
  selections,
  hasSelection,
  ctaLabel,
  ctaJoined,
  onParticipate,
  onRegistrationSubmit,
  onCloseRegistration,
  onSelectionsChange,
  onEditProfile,
}: ChampPageHeroMobileProps) {
  const hero = getChampHeroContent(competition)
  const heroImageUrl = getChampHeroImageUrl(competition)

  const registrationActions = (
    <div className="mb-8 mx-5 mt-5 flex w-[calc(100%-40px)] gap-4">
      <button
        type="button"
        className="inline-flex h-[42px] w-[160px] shrink-0 items-center justify-center rounded-lg border-0 bg-[var(--bg-base-default,#FFF)] px-6 py-4 font-inter text-[17px] font-semibold leading-6 tracking-[-0.204px] text-[#1a1a1f] transition-opacity disabled:cursor-default disabled:opacity-50"
        onClick={onCloseRegistration}
        disabled={isSubmitting}
      >
        Back
      </button>
      <button
        type="button"
        className="inline-flex h-[42px] w-[160px] shrink-0 items-center justify-center rounded-lg border-0 px-6 py-4 font-inter text-[17px] font-semibold leading-6 tracking-[-0.204px] text-white transition-opacity disabled:cursor-default disabled:opacity-50"
        style={{
          background:
            'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
        }}
        onClick={onRegistrationSubmit}
        disabled={isSubmitting || !hasSelection}
      >
        {isSubmitting ? 'Submitting…' : 'Send'}
      </button>
    </div>
  )

  return (
    <div className="champ-hero-mobile relative flex w-full flex-col items-start md:hidden" data-node-id="2279:7362">
      <div className="champ-hero-mobile-inner relative z-[2] w-full shrink-0 pt-[110px]">
        <div
          className="champ-hero-mobile-content box-border mx-5 flex w-[calc(100%-40px)] flex-col gap-5"
          data-node-id="2279:7363"
        >
          {isRegistrationMode ? (
            <TradingRegistrationForm
              criteria={criteria}
              selections={selections}
              showCategoryLabels={isEditMode}
              onSelectionsChange={onSelectionsChange}
              errorMessage={registerError}
            />
          ) : (
            <div className="flex w-full flex-col gap-5" data-node-id="2279:7371">
              <h1
                className={cn(
                  'm-0 break-words text-[40px] font-normal leading-[1.1] tracking-[-0.8px] text-white',
                  interTight.className,
                )}
              >
                {hero.title}
              </h1>
              <p className="m-0 font-inter text-[16px] font-normal leading-[24px] tracking-[-0.128px] text-[rgba(255,255,255,0.72)]">
                {hero.subtitle}
              </p>
              <div className="w-full box-border flex flex-col gap-3">
                <button
                  type="button"
                  className="block w-full cursor-pointer border-0 bg-transparent p-0 font-inherit text-inherit disabled:cursor-default"
                  onClick={onParticipate}
                  disabled={ctaJoined}
                  data-node-id="2603:4939"
                >
                  <span
                    className={cn(
                      'flex h-[42px] w-full items-center justify-center rounded-[8px] px-[24px] font-inter text-[17px] font-semibold leading-[24px] tracking-[-0.204px] text-white whitespace-nowrap transition-opacity',
                      ctaJoined
                        ? 'border border-[rgba(128,31,219,0.35)] bg-white/[0.12]'
                        : 'hover:opacity-90',
                    )}
                    style={
                      !ctaJoined
                        ? {
                            backgroundImage:
                              'linear-gradient(-10.26deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                          }
                        : undefined
                    }
                  >
                    {ctaLabel}
                  </span>
                </button>
                {isParticipating && criteria.length > 0 && onEditProfile ? (
                  <button
                    type="button"
                    className="flex h-[42px] w-full items-center justify-center rounded-[8px] border-0 bg-white px-[24px] font-inter text-[17px] font-semibold leading-[24px] tracking-[-0.204px] text-[#1a1a1f] cursor-pointer transition-opacity hover:opacity-90"
                    onClick={onEditProfile}
                    data-node-id="2822:43168"
                  >
                    Edit profile
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>

      {!isRegistrationMode ? (
        <>
          <div
            className="champ-hero-mobile-visual pointer-events-none relative z-[1] mx-auto h-[350px] w-[376px] max-w-full shrink-0 overflow-hidden"
            data-node-id="2279:8661"
          >
            <CompetitionAdjustedImage
              src={heroImageUrl}
              slot="heroMobile"
              adjustments={competition.imageAdjustments}
              className="h-full w-full"
              imgClassName="block h-full w-full"
            />
          </div>
          <ChampPageMobileMeta competition={competition} />
        </>
      ) : null}

      {isRegistrationMode ? registrationActions : null}
    </div>
  )
}
