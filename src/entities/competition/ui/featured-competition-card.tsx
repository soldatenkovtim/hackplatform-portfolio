'use client'

import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import type { CompetitionImageSlot } from '../lib/competition-image-specs'
import { Competition } from '../types'
import { getCompetitionSlotImageUrl } from '../lib/competition-image-urls'
import { getDaysRemaining } from '../lib/competition-dates'
import {
  formatDaysLeftLabel,
  formatPrizeLabel,
  formatParticipantsLabel,
} from '../lib/competition-labels'
import { getFeaturedMobilePosterUrl } from '../lib/featured-card-media'
import { getCompetitionPath } from '../lib/competition-slug'
import { formatShortDescriptionForTwoLines } from '../lib/short-description'
import { CompetitionAdjustedImage } from './competition-adjusted-image'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface FeaturedCompetitionCardProps {
  competition: Competition
  /** Слот кадрирования для десктоп-фона (главная vs избранное) */
  desktopImageSlot?: Extract<CompetitionImageSlot, 'homepageDesktop' | 'featuredDesktop'>
}

export function FeaturedCompetitionCard({
  competition,
  desktopImageSlot = 'featuredDesktop',
}: FeaturedCompetitionCardProps) {
  const daysRemaining = getDaysRemaining(competition.endDate)
  const daysLeftLabel = formatDaysLeftLabel(competition.endDate)
  const participantsLabel = formatParticipantsLabel(competition.participantsCount ?? 0)
  const prizeLabel = formatPrizeLabel(competition.prize)
  const cardBg = getCompetitionSlotImageUrl(competition, desktopImageSlot)
  const mobilePosterUrl = getFeaturedMobilePosterUrl(competition)
  const showPrize = Boolean(prizeLabel)
  const showHiring = Boolean(competition.isHiring)
  const href = getCompetitionPath(competition)
  const shortDescription = formatShortDescriptionForTwoLines(competition.shortDescription)

  return (
    <Link href={href} className="featured-card" style={{ textDecoration: 'none' }}>
      {/* Десктоп — без изменений */}
      <div className="featured-card-desktop">
        <div className="featured-card-bg" aria-hidden>
          <CompetitionAdjustedImage
            src={cardBg}
            slot={desktopImageSlot}
            adjustments={competition.imageAdjustments}
            wrap={false}
            imgClassName="featured-card-bg-img"
          />
        </div>

        <div className="featured-card-text">
          <div className="featured-card-top">
            <h3 className="featured-card-title">{competition.title}</h3>
            <p className="featured-card-desc">{shortDescription}</p>
          </div>

          <div className="featured-card-meta">
            <div className="meta-row">
              <div className="meta-item">
                <img src="/new-icons/clock-filled.svg" alt="" className="meta-icon" />
                <span>{daysRemaining}</span>
              </div>
              <div className="meta-item">
                <img src="/new-icons/person-filled.svg" alt="" className="meta-icon" />
                <span>{participantsLabel}</span>
              </div>
              <div className="meta-col">
                {showPrize && prizeLabel ? (
                  <div className="meta-item">
                    <img src="/new-icons/ruble-circle.svg" alt="" className="meta-icon" />
                    <span>{prizeLabel}</span>
                  </div>
                ) : null}
                {showHiring ? (
                  <div className="meta-item meta-item-hiring">
                    <img src="/new-icons/magnifying-glass.svg" alt="" className="meta-icon" />
                    <span>Team is hiring</span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="featured-card-action">
            <span className="featured-card-btn">
              <span className="featured-card-btn-text">Learn more</span>
            </span>
          </div>
        </div>
      </div>

      {/* Мобилка — Figma 2554:13490, постер как на главной */}
      <div className="featured-card-mobile">
        <div className="featured-card-poster" aria-hidden>
          <CompetitionAdjustedImage
            src={mobilePosterUrl}
            slot="homepageMobile"
            adjustments={competition.imageAdjustments}
            className="h-full w-full"
          />
        </div>

        <div className="featured-card-mobile-head">
          <h3 className={`featured-card-mobile-title ${interTight.className}`}>
            {competition.title}
          </h3>
          <p className="featured-card-mobile-desc">{shortDescription}</p>
        </div>

        <div className="featured-card-mobile-meta">
          <div className="featured-card-mobile-meta-item">
            <img src="/new-icons/clock-filled.svg" alt="" className="featured-card-mobile-icon" />
            <span>{daysLeftLabel}</span>
          </div>
          <div className="featured-card-mobile-meta-item">
            <img src="/new-icons/person-filled.svg" alt="" className="featured-card-mobile-icon" />
            <span>{competition.organizer}</span>
          </div>
          {showPrize && prizeLabel ? (
            <div className="featured-card-mobile-meta-item">
              <img src="/new-icons/ruble-circle.svg" alt="" className="featured-card-mobile-icon" />
              <span>{prizeLabel}</span>
            </div>
          ) : null}
        </div>

        <span className="featured-card-mobile-cta">
          <span className="featured-card-mobile-cta-label">View details</span>
        </span>
      </div>

      <style jsx global>{`
        .featured-card-mobile-cta {
          display: block;
          width: 100%;
          margin: 0;
          padding: 0;
          border: none;
          background: none;
          text-decoration: none;
          cursor: pointer;
        }

        .featured-card-mobile-cta-label {
          display: flex;
          box-sizing: border-box;
          width: 260px;
          height: 42px;
          margin: 0 auto;
          padding: 10px 12px;
          justify-content: center;
          align-items: center;
          border-radius: 8px;
          background: linear-gradient(
            306.83deg,
            #feda3b -2.67%,
            #ef5541 38.9%,
            #801fdb 77.17%,
            #7e2a89 98.46%
          );
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: -0.056px;
          white-space: nowrap;
        }

        .featured-card:hover .featured-card-mobile-cta-label {
          opacity: 0.92;
        }
      `}</style>

      <style jsx>{`
        :global(.featured-card) {
          display: flex;
          width: 100%;
          max-width: 1130px;
          cursor: pointer;
        }

        .featured-card-mobile {
          display: none;
        }

        .featured-card-desktop {
          display: flex;
          width: 100%;
          min-height: 432px;
          border-radius: 8px;
          overflow: hidden;
          position: relative;
        }

        .featured-card-bg {
          position: absolute;
          inset: 0;
          overflow: hidden;
          border-radius: 8px;
          pointer-events: none;
        }

        .featured-card-bg-img {
          position: absolute;
          width: 100.86%;
          height: 110.41%;
          left: 0.01%;
          top: 0.02%;
          max-width: none;
          object-fit: cover;
        }

        .featured-card-text {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 40px;
          padding: 40px;
          width: 679px;
          flex-shrink: 0;
          box-sizing: border-box;
        }

        .featured-card-top {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .featured-card-title {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 32px;
          font-weight: 500;
          line-height: 42px;
          letter-spacing: -0.576px;
          margin: 0;
          white-space: pre-wrap;
          word-break: break-word;
        }

        .featured-card-desc {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
          margin: 0;
          white-space: pre-line;
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          word-break: break-word;
        }

        .featured-card-meta {
          display: flex;
          flex-direction: column;
          width: 100%;
        }

        .meta-row {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          gap: 12px 40px;
          width: 562px;
          max-width: 100%;
        }

        .meta-col {
          display: flex;
          flex-direction: column;
          gap: 12px;
          justify-content: center;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
          white-space: nowrap;
        }

        .meta-item-hiring {
          gap: 10px;
          font-size: 17px;
          font-weight: 400;
          letter-spacing: -0.17px;
        }

        :global(.meta-icon) {
          width: 24px;
          height: 24px;
          flex-shrink: 0;
        }

        .featured-card-action {
          display: flex;
          align-items: center;
          width: 100%;
        }

        .featured-card-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 16px;
          background: rgba(79, 79, 89, 0.24);
          border-radius: 8px;
          transition: background-color 0.2s ease;
        }

        .featured-card-btn-text {
          padding: 0 8px;
          color: #ebebf2;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.128px;
        }

        :global(.featured-card:hover) .featured-card-btn {
          background: rgba(79, 79, 89, 0.4);
        }

        @media (max-width: 900px) {
          .featured-card-text {
            width: 100%;
            padding: 24px;
          }

          .meta-row {
            width: 100%;
          }

          .featured-card-title {
            font-size: 24px;
            line-height: 32px;
          }

          .meta-item {
            font-size: 16px;
          }

          :global(.meta-icon) {
            width: 20px;
            height: 20px;
          }
        }

        @media (max-width: 639px) {
          :global(.featured-card) {
            max-width: none;
            flex-direction: column;
            align-items: center;
          }

          .featured-card-desktop {
            display: none;
          }

          .featured-card-mobile {
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            gap: 20px;
          }

          .featured-card-poster {
            display: block;
            width: 260px;
            height: 345px;
            flex-shrink: 0;
            border-radius: 4px;
            border: 1px solid transparent;
            overflow: hidden;
            background-image:
              linear-gradient(#0b0b0b, #0b0b0b),
              linear-gradient(
                306.83deg,
                #feda3b -2.67%,
                #ef5541 38.9%,
                #801fdb 77.17%,
                #7e2a89 98.46%
              );
            background-origin: padding-box, border-box;
            background-clip: padding-box, border-box;
          }

          .featured-card-mobile-head {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            width: 100%;
            max-width: 353px;
            text-align: center;
          }

          .featured-card-mobile-title {
            margin: 0;
            color: #fff;
            font-size: 24px;
            font-weight: 400;
            line-height: 1.1;
            letter-spacing: -0.48px;
            word-break: break-word;
          }

          .featured-card-mobile-desc {
            margin: 0;
            color: #6f6f7c;
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            font-weight: 400;
            line-height: 1.2;
            letter-spacing: -0.14px;
          white-space: pre-line;
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
            word-break: break-word;
          }

          .featured-card-mobile-meta {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 6px;
            width: 100%;
            max-width: 353px;
            padding: 0 20px;
            box-sizing: border-box;
          }

          .featured-card-mobile-meta-item {
            display: flex;
            align-items: center;
            gap: 10px;
            min-height: 31px;
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 24px;
            font-weight: 400;
            line-height: 32px;
            letter-spacing: -0.48px;
          }

          .featured-card-mobile-icon {
            width: 26px;
            height: 26px;
            flex-shrink: 0;
          }

          .featured-card-mobile-meta-item span {
            word-break: break-word;
          }
        }
      `}</style>
    </Link>
  )
}
