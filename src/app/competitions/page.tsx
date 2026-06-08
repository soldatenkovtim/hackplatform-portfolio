'use client'

import { useMemo, useState, useEffect } from 'react'
import { FeaturedCompetitionsSection } from '@/entities/competition'
import { Competition } from '@/entities/competition'
import {
  filterActiveCompetitions,
  filterFeaturedCompetitions,
} from '@/entities/competition/lib/competition-dates'
import {
  formatActiveCompetitionsLabel,
  formatParticipantsLabel,
  formatPrizeFundLabel,
  parseRewardRubles,
} from '@/shared/lib/hero-stats-format'
import { CompetitionsHero, ActiveCompetitions, ProfileLeaderboard, PartnershipForm } from '@/widgets'
import { ScrollReveal } from '@/shared/ui'

const ICON_ACTIVE = '/icons/integrations/activecompetition-bugbounty.svg'
const ICON_PERSON = '/icons/collab/person-bugbounty.svg'
const ICON_PRIZE = '/icons/prize-bugbounty.svg'

export default function CompetitionsPage() {
  const [competitions, setCompetitions] = useState<Competition[] | null>(null)

  useEffect(() => {
    const loadCompetitions = async () => {
      try {
        const response = await fetch('/api/competitions')
        if (response.ok) {
          const data = await response.json()
          setCompetitions(data)
        } else {
          setCompetitions([])
        }
      } catch (error) {
        console.error('Error loading competitions:', error)
        setCompetitions([])
      }
    }
    loadCompetitions()
  }, [])

  const featuredCompetitions = useMemo(
    () => filterFeaturedCompetitions(competitions ?? []),
    [competitions],
  )

  const activeCompetitions = useMemo(
    () => filterActiveCompetitions(competitions ?? []),
    [competitions],
  )

  const mobileStats = useMemo(() => {
    if (!competitions) return null
    const active = filterActiveCompetitions(competitions)
    return {
      activeCount: active.length,
      participants: active.reduce((s, c) => s + (c.participantsCount ?? 0), 0),
      prizeRubles: active.reduce((s, c) => s + parseRewardRubles(c.prize ?? ''), 0),
    }
  }, [competitions])

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#000' }}>
      <CompetitionsHero competitions={competitions} />

      {mobileStats ? (
        <section className="comp-mobile-stats">
          <div className="comp-mobile-stats__item">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ICON_ACTIVE} alt="" width={26} height={26} aria-hidden />
            <span>{formatActiveCompetitionsLabel(mobileStats.activeCount)}</span>
          </div>
          <div className="comp-mobile-stats__item">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ICON_PERSON} alt="" width={26} height={26} aria-hidden />
            <span>{formatParticipantsLabel(mobileStats.participants)}</span>
          </div>
          <div className="comp-mobile-stats__item">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ICON_PRIZE} alt="" width={26} height={26} aria-hidden />
            <span>{formatPrizeFundLabel(mobileStats.prizeRubles)}</span>
          </div>
          <style jsx>{`
            .comp-mobile-stats {
              display: none;
            }
            @media (max-width: 639px) {
              .comp-mobile-stats {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                gap: 6px;
                width: 100%;
                padding: 10px 20px;
                box-sizing: border-box;
                background: #000;
              }
              .comp-mobile-stats__item {
                display: flex;
                align-items: center;
                gap: 10px;
                height: 33px;
                color: #fff;
                font-family: 'Inter', sans-serif;
                font-size: 24px;
                font-weight: 400;
                line-height: 56px;
                letter-spacing: -0.48px;
                white-space: nowrap;
              }
              .comp-mobile-stats__item img {
                flex-shrink: 0;
              }
            }
          `}</style>
        </section>
      ) : null}

      <ScrollReveal>
        <FeaturedCompetitionsSection competitions={featuredCompetitions} showMoreButton={false} />
      </ScrollReveal>

      <ScrollReveal>
        <ActiveCompetitions competitions={activeCompetitions} />
      </ScrollReveal>

      <ScrollReveal>
        <ProfileLeaderboard />
      </ScrollReveal>

      <ScrollReveal>
        <PartnershipForm source="competitions" />
      </ScrollReveal>
    </div>
  )
}
