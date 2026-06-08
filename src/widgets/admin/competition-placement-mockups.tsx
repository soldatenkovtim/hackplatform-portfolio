'use client'

import type { Competition } from '@/entities/competition/types'
import type { CompetitionImageSlot } from '@/entities/competition/lib/competition-image-specs'
import { getImageSpec } from '@/entities/competition/lib/competition-image-specs'
import { getCompetitionSlotImageUrl } from '@/entities/competition/lib/competition-image-urls'
import {
  formatDaysLeftLabel,
  formatPrizeLabel,
} from '@/entities/competition/lib/competition-labels'
import { getDaysRemaining } from '@/entities/competition/lib/competition-dates'
import { formatShortDescriptionForTwoLines } from '@/entities/competition/lib/short-description'
import { CompetitionAdjustedImage } from '@/entities/competition/ui/competition-adjusted-image'
import { FeaturedCompetitionCard } from '@/entities/competition/ui/featured-competition-card'
import { cn } from '@/shared/lib/utils'

const GRADIENT_BTN =
  'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)'

type Props = {
  competition: Competition
  activeSlot?: CompetitionImageSlot | null
  slots?: CompetitionImageSlot[]
  hideIntro?: boolean
  className?: string
}

const ALL_MOCKUP_SLOTS: CompetitionImageSlot[] = [
  'heroMobile',
  'heroDesktop',
  'carouselMobile',
  'homepageMobile',
  'homepageDesktop',
  'featuredDesktop',
  'profileMobile',
  'profileDesktop',
]

export function CompetitionPlacementMockups({
  competition,
  activeSlot,
  slots,
  hideIntro = false,
  className,
}: Props) {
  const visibleSlots = slots ?? ALL_MOCKUP_SLOTS

  return (
    <div className={cn('space-y-4', className)}>
      {!hideIntro ? (
        <div className="rounded-lg border border-violet-500/25 bg-violet-950/30 px-4 py-3">
          <p className="m-0 text-sm font-medium text-violet-100">As on the site</p>
          <p className="m-0 mt-1 text-xs leading-relaxed text-violet-200/70">
            Text and buttons match what users see. Adjust the frame so important content is not covered
            by the title and labels.
          </p>
        </div>
      ) : null}

      {visibleSlots.map((slot) => (
        <CompetitionSlotMockup
          key={slot}
          competition={competition}
          slot={slot}
          activeSlot={activeSlot}
        />
      ))}
    </div>
  )
}

export function CompetitionSlotMockup({
  competition,
  slot,
  activeSlot,
}: {
  competition: Competition
  slot: CompetitionImageSlot
  activeSlot?: CompetitionImageSlot | null
}) {
  const daysLeft = formatDaysLeftLabel(competition.endDate)
  const prize = formatPrizeLabel(competition.prize)
  const participants = `${competition.participantsCount ?? 0} Participants`
  const carouselDays = getDaysRemaining(competition.endDate)
  const carouselPrize = competition.prize?.trim()
  const organizer = competition.organizer || 'Organizer'
  const shortDescription = formatShortDescriptionForTwoLines(competition.shortDescription)
  const profileMetric = getProfileMetricLabel(competition)
  const mobileProfileMetric = getProfileMobileMetric(competition)

  switch (slot) {
    case 'heroMobile':
      return (
        <MockupSection slot="heroMobile" activeSlot={activeSlot} title="Competition page · mobile">
        <div className="mx-auto w-full max-w-[376px] overflow-hidden rounded-xl bg-[#0c0c12] ring-1 ring-white/10">
          <div className="px-5 pt-4 pb-3">
            <h3 className="m-0 text-[22px] font-normal leading-[1.15] tracking-[-0.4px] text-white line-clamp-3">
              {competition.title || 'Competition title'}
            </h3>
            <p className="m-0 mt-2 text-sm leading-snug text-white/70 line-clamp-2 whitespace-pre-line">
              {shortDescription || 'Short description'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-white/55">
              <span className="rounded-md bg-white/10 px-2 py-0.5">{daysLeft}</span>
              <span className="rounded-md bg-white/10 px-2 py-0.5">{organizer}</span>
              {prize ? (
                <span className="rounded-md bg-white/10 px-2 py-0.5">{prize}</span>
              ) : null}
            </div>
            <button
              type="button"
              className="mt-4 h-9 rounded-lg px-4 text-sm font-semibold text-white"
              style={{ background: GRADIENT_BTN }}
            >
              Join
            </button>
          </div>
          <div className="relative w-full bg-black/40" style={{ aspectRatio: '376 / 350' }}>
            <CompetitionAdjustedImage
              src={getCompetitionSlotImageUrl(competition, 'heroMobile')}
              slot="heroMobile"
              adjustments={competition.imageAdjustments}
              className="absolute inset-0 h-full w-full"
            />
          </div>
        </div>
        </MockupSection>
      )
    case 'heroDesktop':
      return (
        <MockupSection slot="heroDesktop" activeSlot={activeSlot} title="Competition page · desktop">
        <div className="overflow-hidden rounded-xl bg-[#0c0c12] ring-1 ring-white/10">
          <div className="flex min-h-[220px] flex-col md:flex-row">
            <div className="flex flex-1 flex-col justify-center px-6 py-5 md:max-w-[42%]">
              <h3 className="m-0 text-xl font-normal leading-tight text-white line-clamp-2">
                {competition.title || 'Title'}
              </h3>
              <p className="m-0 mt-2 text-sm text-white/65 line-clamp-2 whitespace-pre-line">
                {shortDescription || 'Description'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-[10px] text-white/50">
                <span>{daysLeft}</span>
                <span>·</span>
                <span>{organizer}</span>
                {prize ? (
                  <>
                    <span>·</span>
                    <span>{prize}</span>
                  </>
                ) : null}
              </div>
              <button
                type="button"
                className="mt-4 w-fit rounded-lg px-4 py-2 text-xs font-semibold text-white"
                style={{ background: GRADIENT_BTN }}
              >
                Join
              </button>
            </div>
            <div className="relative min-h-[180px] flex-1 bg-black/50 md:min-h-[220px]">
              <CompetitionAdjustedImage
                src={getCompetitionSlotImageUrl(competition, 'heroDesktop')}
                slot="heroDesktop"
                adjustments={competition.imageAdjustments}
                className="absolute inset-0 h-full w-full"
              />
            </div>
          </div>
        </div>
        </MockupSection>
      )
    case 'carouselMobile':
      return (
        <MockupSection slot="carouselMobile" activeSlot={activeSlot} title="Competition list · carousel">
          <div className="mx-auto w-full max-w-[368px] overflow-hidden rounded-xl bg-[#151519] ring-1 ring-white/10">
            <div className="relative h-[220px] w-full bg-black/40 sm:h-[350px]">
              <CompetitionAdjustedImage
                src={getCompetitionSlotImageUrl(competition, 'carouselMobile')}
                slot="carouselMobile"
                adjustments={competition.imageAdjustments}
                className="absolute inset-0 h-full w-full"
              />
            </div>
            <div className="flex flex-col gap-4 p-4 sm:gap-6 sm:p-6">
              <div>
                <h4 className="m-0 text-lg font-medium leading-tight text-white line-clamp-2 sm:text-2xl">
                  {competition.title}
                </h4>
                <p className="m-0 mt-2 text-sm leading-snug text-white/55 line-clamp-2 whitespace-pre-line sm:text-[15px]">
                  {shortDescription}
                </p>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/60 sm:text-sm">
                <span>{carouselDays}</span>
                <span>{participants}</span>
                {carouselPrize ? <span>{carouselPrize}</span> : null}
              </div>
              <div>
                <span className="inline-flex rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-[#ebebf2]">
                  Learn more
                </span>
              </div>
            </div>
          </div>
        </MockupSection>
      )
    case 'homepageMobile':
      return (
        <MockupSection slot="homepageMobile" activeSlot={activeSlot} title="Home · poster · mobile">
          {competition.showOnHomepage ? (
            <div className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-4 rounded-xl bg-[#0b0b0b] p-4 ring-1 ring-white/10">
              <div className="relative w-[260px] overflow-hidden rounded-[4px]" style={{ aspectRatio: '260 / 345' }}>
                <CompetitionAdjustedImage
                  src={getCompetitionSlotImageUrl(competition, 'homepageMobile')}
                  slot="homepageMobile"
                  adjustments={competition.imageAdjustments}
                  className="absolute inset-0 h-full w-full"
                />
              </div>
              <div className="w-full text-center">
                <h4 className="m-0 text-2xl font-normal leading-tight tracking-[-0.48px] text-white line-clamp-2">
                  {competition.title}
                </h4>
                <p className="m-0 mt-2 text-sm text-[#6f6f7c] line-clamp-2 whitespace-pre-line">
                  {shortDescription}
                </p>
              </div>
              <div className="w-full max-w-[353px] space-y-1.5 px-2">
                <p className="m-0 text-xl leading-8 tracking-[-0.48px] text-white">{daysLeft}</p>
                <p className="m-0 text-xl leading-8 tracking-[-0.48px] text-white">{organizer}</p>
                {prize ? <p className="m-0 text-xl leading-8 tracking-[-0.48px] text-white">{prize}</p> : null}
              </div>
              <div className="w-[260px]">
                <span
                  className="flex h-[42px] items-center justify-center rounded-lg text-sm font-medium text-white"
                  style={{ background: GRADIENT_BTN }}
                >
                  View
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-zinc-500 px-1">
              Poster hidden — &quot;Show on homepage&quot; is not enabled in the admin form.
            </p>
          )}
        </MockupSection>
      )
    case 'homepageDesktop':
      return (
        <MockupSection slot="homepageDesktop" activeSlot={activeSlot} title="Home · large card · desktop">
          {competition.showOnHomepage ? (
            <FeaturedCompetitionCard competition={competition} desktopImageSlot="homepageDesktop" />
          ) : (
            <p className="text-xs text-zinc-500 px-1">
              Poster hidden — &quot;Show on homepage&quot; is not enabled in the admin form.
            </p>
          )}
        </MockupSection>
      )
    case 'featuredDesktop':
      return (
        <MockupSection slot="featuredDesktop" activeSlot={activeSlot} title="Featured · desktop">
          <FeaturedCompetitionCard competition={competition} desktopImageSlot="featuredDesktop" />
        </MockupSection>
      )
    case 'profileMobile':
      return (
        <MockupSection slot="profileMobile" activeSlot={activeSlot} title="Profile · мобилка">
          <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-xl bg-[#0b0b0b] ring-1 ring-white/10">
            <div className="relative p-4">
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <CompetitionAdjustedImage
                  src={getCompetitionSlotImageUrl(competition, 'profileMobile')}
                  slot="profileMobile"
                  adjustments={competition.imageAdjustments}
                  className="h-full w-full"
                />
              </div>
              <div className="relative z-10">
                <h4 className="m-0 text-[24px] font-medium leading-7 tracking-[-0.384px] text-white line-clamp-2">
                  {competition.title}
                </h4>
                <p className="m-0 mt-[14px] text-[14px] font-normal leading-5 tracking-[-0.056px] text-white/70 line-clamp-2 whitespace-pre-line">
                  {shortDescription}
                </p>
                <p className="m-0 mt-4 text-[16px] font-medium uppercase leading-6 tracking-[-0.128px] text-[#c0c0cc]">
                  {mobileProfileMetric.label}
                </p>
                <p className={`m-0 text-[20px] font-medium leading-6 tracking-[-0.28px] ${mobileProfileMetric.valueClassName}`}>
                  {mobileProfileMetric.value}
                </p>
                <div className="w-full opacity-0 pointer-events-none" style={{ aspectRatio: '296 / 240' }} />
                <div className="mt-3">
                  <span className="flex h-[56px] w-full items-center justify-center rounded-lg bg-[#2f2f37] px-6 text-[17px] font-semibold leading-6 tracking-[-0.204px] text-[#ebebf2]">
                    Competition page
                  </span>
                </div>
              </div>
            </div>
          </div>
        </MockupSection>
      )
    case 'profileDesktop':
      return (
        <MockupSection slot="profileDesktop" activeSlot={activeSlot} title="Profile · ПК">
          <div className="relative overflow-hidden rounded-xl bg-[#0b0b0b] ring-1 ring-white/10">
            <div className="pointer-events-none absolute inset-0">
              <CompetitionAdjustedImage
                src={getCompetitionSlotImageUrl(competition, 'profileDesktop')}
                slot="profileDesktop"
                adjustments={competition.imageAdjustments}
                className="h-full w-full"
              />
            </div>
            <div className="relative z-10 min-h-[200px] p-5 md:min-h-[268px] md:p-8">
              <div className="max-w-[55%]">
                <h4 className="m-0 text-xl font-medium leading-tight text-white line-clamp-2 md:text-2xl">
                  {competition.title}
                </h4>
                <p className="m-0 mt-2 text-sm text-white/60 line-clamp-2 whitespace-pre-line md:text-base">
                  {shortDescription}
                </p>
                <p className="m-0 mt-6 text-[18px] font-medium leading-7 tracking-[-0.216px] text-white md:text-[24px] md:tracking-[-0.384px]">
                  {profileMetric}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <span className="inline-flex h-[52px] items-center justify-center rounded-lg bg-[#2f2f37] px-8 text-[17px] font-semibold tracking-[-0.204px] text-[#ebebf2]">
                    Competition page
                  </span>
                </div>
              </div>
            </div>
          </div>
        </MockupSection>
      )
    default:
      return null
  }
}

function getProfileMetricLabel(competition: Competition): string {
  const raw = competition as Competition & {
    progress?: number
    score?: number
  }
  const rawStatus = String((competition as { status?: string }).status ?? '')

  if (typeof raw.score === 'number') {
    return `Score: ${raw.score.toFixed(2)}`
  }

  if (typeof raw.progress === 'number') {
    return `Strategy balance growth: ${raw.progress}%`
  }

  if (rawStatus === 'completed' || rawStatus === 'calculating') {
    return 'Score: 128.40'
  }

  return 'Strategy balance growth: +12.4%'
}

function getProfileMobileMetric(competition: Competition): {
  label: string
  value: string
  valueClassName: string
} {
  const raw = competition as Competition & {
    progress?: number
    score?: number
  }
  const rawStatus = String((competition as { status?: string }).status ?? '')

  if (
    typeof raw.score === 'number' &&
    (rawStatus === 'completed' || rawStatus === 'calculating')
  ) {
    return {
      label: 'Score:',
      value: raw.score.toFixed(2),
      valueClassName: 'text-[#F59E0B]',
    }
  }

  const progressValue = typeof raw.progress === 'number' ? raw.progress : 0
  return {
    label: 'Strategy balance growth:',
    value: `${progressValue}%`,
    valueClassName: 'text-[#1d9169]',
  }
}

function MockupSection({
  slot,
  activeSlot,
  title,
  children,
}: {
  slot: CompetitionImageSlot
  activeSlot?: CompetitionImageSlot | null
  title: string
  children: React.ReactNode
}) {
  const spec = getImageSpec(slot)
  const isActive = activeSlot === slot

  return (
    <section
      id={`placement-mockup-${slot}`}
      className={cn(
        'scroll-mt-4 rounded-xl border p-3 transition-colors',
        isActive
          ? 'border-violet-400/60 bg-violet-500/10 ring-1 ring-violet-400/30'
          : 'border-zinc-800 bg-zinc-900/40',
      )}
    >
      <p className="m-0 text-xs font-medium text-zinc-200">{title}</p>
      <p className="m-0 mt-0.5 text-[10px] text-zinc-500">
        {spec.width}×{spec.height} · {spec.whereOnSite}
      </p>
      <div className="mt-3">{children}</div>
    </section>
  )
}
