'use client'

import { useCallback, useRef, useState } from 'react'
import Link from 'next/link'
import { Competition } from '@/entities/competition'
import { getCompetitionSlotImageUrl } from '@/entities/competition/lib/competition-image-urls'
import { CompetitionAdjustedImage } from '@/entities/competition/ui/competition-adjusted-image'
import { getDaysRemaining } from '@/entities/competition/lib/competition-dates'
import { getCompetitionPath } from '@/entities/competition/lib/competition-slug'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { getPluralForm } from '@/shared/lib/utils'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface ActiveCompetitionsProps {
  competitions: Competition[]
}

export function ActiveCompetitions({ competitions }: ActiveCompetitionsProps) {
  const [activeSlide, setActiveSlide] = useState(0)
  const sliderRef = useRef<HTMLDivElement>(null)

  const handleScroll = useCallback(() => {
    if (!sliderRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current
    const totalCards = competitions.length
    if (totalCards <= 1) return
    const maxScroll = scrollWidth - clientWidth
    const index = maxScroll > 0 ? Math.round((scrollLeft / maxScroll) * (totalCards - 1)) : 0
    setActiveSlide(index)
  }, [competitions.length])

  if (competitions.length === 0) return null

  const renderCard = (competition: Competition) => {
    const imageUrl = getCompetitionSlotImageUrl(competition, 'carouselMobile')
    const participantsCount = competition.participantsCount ?? 0
    return (
      <div className="ac-card">
        <div className="ac-card-image">
          <CompetitionAdjustedImage
            src={imageUrl}
            alt={competition.title}
            slot="carouselMobile"
            adjustments={competition.imageAdjustments}
            wrap={false}
            imgClassName="ac-card-image-img"
          />
        </div>
        <div className="ac-card-body">
          <div className="ac-card-text">
            <h3 className="ac-card-title">{competition.title}</h3>
            <p className="ac-card-desc">{competition.shortDescription}</p>
          </div>
          <div className="ac-card-bottom">
            <div className="ac-card-meta">
              <div className="ac-meta-item">
                <img src="/new-icons/clock-filled.svg" alt="" className="ac-meta-icon" />
                <span>{getDaysRemaining(competition.endDate)}</span>
              </div>
              <div className="ac-meta-item">
                <img src="/new-icons/person-filled.svg" alt="" className="ac-meta-icon" />
                <span>
                  {participantsCount} {getPluralForm(participantsCount, 'участник', 'участника', 'участников')}
                </span>
              </div>
              {competition.prize ? (
                <div className="ac-meta-item">
                  <img src="/new-icons/ruble-circle.svg" alt="" className="ac-meta-icon" />
                  <span>{competition.prize}</span>
                </div>
              ) : null}
            </div>
            <div className="ac-card-action">
              <span className="ac-card-btn">Learn more</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <section id="active-competitions" className="active-section">
      <div className="active-bg-glow active-bg-glow--desktop" aria-hidden>
        <img src="/competitions/active-section-glow.png" alt="" className="active-bg-glow-img" />
      </div>
      <div className="active-bg-glow active-bg-glow--mobile" aria-hidden />

      <div className="active-inner">
        <h2 className={`active-title ${interTight.className}`}>
          Активные соревнования
        </h2>

        {/* Десктоп / планшет — обычная сетка */}
        <div className="ac-grid">
          {competitions.map((competition) => (
            <Link
              key={competition.id}
              href={getCompetitionPath(competition)}
              className="ac-card-link"
            >
              {renderCard(competition)}
            </Link>
          ))}
        </div>

        {/* Мобилка — нативный scroll-snap (как Bug Bounty) */}
        <div className="ac-mobile">
          <div
            className={`ac-slider${competitions.length === 1 ? ' ac-slider--single' : ''}`}
            ref={sliderRef}
            onScroll={handleScroll}
          >
            {competitions.map((competition) => (
              <div className="ac-slide" key={`m-${competition.id}`}>
                <Link
                  href={getCompetitionPath(competition)}
                  className="ac-card-link"
                >
                  {renderCard(competition)}
                </Link>
              </div>
            ))}
          </div>

          {competitions.length > 1 && (
            <div className="ac-dots" aria-label="Слайдер навигация">
              {competitions.map((_, i) => (
                <span
                  key={i}
                  className={`ac-dot${i === activeSlide ? ' ac-dot--active' : ''}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        .active-section {
          position: relative;
          width: 100%;
          background: #000;
          padding: 100px 0;
          overflow: hidden;
        }

        .active-bg-glow {
          position: absolute;
          pointer-events: none;
          z-index: 0;
        }

        .active-bg-glow--mobile {
          display: none;
        }

        .active-bg-glow--desktop {
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 100%;
          height: 80%;
        }

        .active-bg-glow-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
        }

        .active-inner {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
          max-width: 1130px;
          margin: 0 auto;
          padding: 0 40px;
          box-sizing: border-box;
        }

        .active-title {
          color: #fff;
          font-size: 52px;
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -1.04px;
          margin: 0;
          text-align: center;
        }

        .ac-grid {
          display: flex;
          flex-wrap: wrap;
          align-items: stretch;
          justify-content: center;
          width: 100%;
          max-width: 1130px;
          gap: 13px;
        }

        .ac-mobile {
          display: none;
        }

        .ac-card-link {
          display: flex;
          flex: 0 0 368px;
          width: 368px;
          max-width: 100%;
          text-decoration: none;
          color: inherit;
        }

        .ac-card {
          display: flex;
          flex-direction: column;
          width: 100%;
          background: #151519;
          border-radius: 12px;
          overflow: hidden;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .ac-card-link:hover .ac-card {
          background: #1c1c22;
        }

        .ac-card-image {
          width: 100%;
          height: 350px;
          overflow: hidden;
          flex-shrink: 0;
        }

        .ac-card-image-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .ac-card-body {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 36px;
          padding: 24px 24px 28px 24px;
          flex: 1;
        }

        .ac-card-text {
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 100%;
        }

        .ac-card-title {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 500;
          line-height: 28px;
          letter-spacing: -0.384px;
          margin: 0;
          word-break: break-word;
        }

        .ac-card-desc {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 15px;
          font-weight: 400;
          line-height: 22px;
          letter-spacing: -0.09px;
          margin: 0;
          word-break: break-word;
        }

        .ac-card-bottom {
          display: flex;
          flex-direction: column;
          gap: 36px;
          margin-top: auto;
          width: 100%;
        }

        .ac-card-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px 40px;
          align-items: flex-start;
        }

        .ac-meta-item {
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

        .ac-meta-icon {
          width: 24px;
          height: 24px;
          flex-shrink: 0;
        }

        .ac-card-action {
          display: flex;
        }

        .ac-card-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 16px;
          background: rgba(79, 79, 89, 0.24);
          border-radius: 8px;
          color: #ebebf2;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.128px;
          transition: background-color 0.2s ease;
        }

        .ac-card-link:hover .ac-card-btn {
          background: rgba(79, 79, 89, 0.4);
        }

        @media (min-width: 640px) {
          .active-inner {
            padding-left: 0;
            padding-right: 0;
          }

          .active-title {
            padding-left: 40px;
            padding-right: 40px;
            box-sizing: border-box;
          }
        }

        @media (max-width: 768px) {
          .active-section {
            padding: 60px 0;
          }

          .active-inner {
            padding: 0 16px;
          }

          .active-title {
            padding-left: 0;
            padding-right: 0;
          }

          .active-title {
            font-size: 32px;
            line-height: 38px;
            letter-spacing: -0.64px;
          }

          .ac-card-image {
            height: 260px;
          }
        }

        @media (max-width: 639px) {
          .active-section {
            padding: 50px 0;
          }

          .active-bg-glow--desktop {
            display: none;
          }

          .active-bg-glow--mobile {
            display: block;
            top: -98px;
            left: -211px;
            width: 846px;
            height: 895px;
            border-radius: 50%;
            opacity: 0.47;
            background: linear-gradient(
              -46.71deg,
              #faf1e6 0.45%,
              #f9dec0 15.8%,
              #ed9fa6 32.05%,
              #994b69 48.29%,
              rgba(51, 22, 86, 0) 64.54%
            );
            filter: blur(100px);
          }

          .active-inner {
            align-items: center;
            gap: 24px;
            padding: 0 20px;
            width: 100%;
            max-width: none;
          }

          .active-title {
            color: #fff;
            font-family: 'Inter Tight', sans-serif;
            font-size: 30px;
            font-weight: 400;
            line-height: 1.1;
            letter-spacing: -0.6px;
            text-align: center;
            width: 100%;
            max-width: 361px;
            padding: 0;
          }

          .ac-grid {
            display: none;
          }

          .ac-mobile {
            display: flex;
            flex-direction: column;
            gap: 0;
            width: 100%;
          }

          .ac-slider {
            display: flex;
            gap: 20px;
            width: calc(100% + 20px);
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            -ms-overflow-style: none;
            padding-right: 20px;
          }

          .ac-slider--single {
            width: 100%;
            padding-right: 0;
            justify-content: center;
          }

          .ac-slider::-webkit-scrollbar {
            display: none;
          }

          .ac-slide {
            flex-shrink: 0;
            width: 85vw;
            max-width: 340px;
            min-width: 0;
            scroll-snap-align: start;
            display: flex;
          }

          .ac-mobile .ac-card-link {
            flex: none;
            width: 100%;
            max-width: none;
            height: 100%;
          }

          .ac-mobile .ac-card {
            width: 100%;
            height: 100%;
            min-height: 480px;
            border-radius: 4px;
          }

          .ac-mobile .ac-card-image {
            height: 350px;
          }

          .ac-mobile .ac-card-body {
            padding: 20px;
          }

          .ac-mobile .ac-card-meta {
            flex-direction: column;
            gap: 10px;
          }

          .ac-meta-item {
            font-size: 18px;
          }

          .ac-dots {
            display: flex;
            gap: 8px;
            align-items: center;
            justify-content: center;
            width: 100%;
            padding-top: 16px;
          }

          .ac-dot {
            width: 6px;
            height: 6px;
            border-radius: 3px;
            background: rgba(255, 255, 255, 0.3);
            transition: all 0.3s ease;
          }

          .ac-dot--active {
            width: 16px;
            background: linear-gradient(90deg, #fdb938 0%, #ef5541 100%);
          }
        }
      `}</style>
    </section>
  )
}
