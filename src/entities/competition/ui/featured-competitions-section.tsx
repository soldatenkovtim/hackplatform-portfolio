'use client'

import { Competition } from '../types'
import { FeaturedCompetitionCard } from './featured-competition-card'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface FeaturedCompetitionsSectionProps {
  competitions: Competition[]
  showMoreButton?: boolean
  onShowMore?: () => void
}

export function FeaturedCompetitionsSection({
  competitions,
}: FeaturedCompetitionsSectionProps) {
  if (competitions.length === 0) return null

  return (
    <section className="featured-section">
      <div className="featured-bg-glow featured-bg-glow--desktop" aria-hidden>
        <img
          src="/competitions/featured-section-glow.png"
          alt=""
          className="featured-bg-glow-img"
        />
      </div>
      <div className="featured-bg-glow featured-bg-glow--mobile" aria-hidden />

      <div className="featured-content">
        <div className="featured-heading">
          <h2 className={`featured-title ${interTight.className}`}>
            Избранные соревнования
          </h2>
        </div>

        <div className="featured-cards">
          {competitions.map((competition) => (
            <FeaturedCompetitionCard key={competition.id} competition={competition} />
          ))}
        </div>
      </div>

      <style jsx>{`
        .featured-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 100px 0;
          position: relative;
          width: 100%;
          background-color: #000;
          overflow: hidden;
        }

        .featured-bg-glow {
          position: absolute;
          pointer-events: none;
          z-index: 0;
        }

        .featured-bg-glow--mobile {
          display: none;
        }

        .featured-bg-glow--desktop {
          right: -5%;
          bottom: -40%;
          width: 70%;
          height: 150%;
        }

        .featured-bg-glow-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: right center;
          display: block;
        }

        .featured-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 40px;
          align-items: center;
          width: 100%;
          padding: 0 40px;
          box-sizing: border-box;
        }

        .featured-heading {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 1130px;
        }

        .featured-title {
          color: #fff;
          font-family: 'Inter Tight', sans-serif;
          font-size: 52px;
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -1.04px;
          margin: 0;
          text-align: center;
          white-space: nowrap;
        }

        .featured-cards {
          display: flex;
          flex-direction: column;
          gap: 40px;
          width: 100%;
          max-width: 1130px;
          align-items: center;
        }

        @media (max-width: 768px) {
          .featured-content {
            padding: 0 20px;
          }

          .featured-title {
            font-size: 32px;
            line-height: 38px;
            letter-spacing: -0.64px;
          }

          .featured-cards {
            gap: 24px;
          }
        }

        @media (max-width: 639px) {
          .featured-section {
            padding: 50px 0;
            padding-top: 80px;
            background: linear-gradient(to bottom, #000 0%, #12100d 160px, #12100d 100%);
            align-items: center;
          }

          .featured-bg-glow--desktop {
            display: none;
          }

          .featured-bg-glow--mobile {
            display: block;
            top: 0;
            left: -7px;
            width: 390px;
            height: 422px;
            border-radius: 422px;
            opacity: 0.3;
            background: linear-gradient(
              135deg,
              #faf1e6 -0.45%,
              #f9dec0 15.8%,
              #ed9fa6 32.05%,
              #994b69 48.29%,
              rgba(51, 22, 86, 0) 64.54%
            );
            filter: blur(80px);
          }

          .featured-content {
            gap: 40px;
            padding: 0 20px;
            align-items: center;
          }

          .featured-heading {
            max-width: 361px;
            width: 100%;
            justify-content: center;
          }

          .featured-title {
            color: #fff;
            text-align: center;
            font-size: 30px;
            font-weight: 400;
            line-height: 110%;
            letter-spacing: -0.6px;
            white-space: normal;
            max-width: none;
            width: 100%;
          }

          .featured-cards {
            gap: 40px;
          }
        }
      `}</style>
    </section>
  )
}
