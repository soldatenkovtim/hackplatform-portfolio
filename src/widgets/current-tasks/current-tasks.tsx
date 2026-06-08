'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { Competition, FeaturedCompetitionCard } from '@/entities/competition'
import { CompetitionAdjustedImage } from '@/entities/competition/ui/competition-adjusted-image'
import { filterHomepageCompetitions } from '@/entities/competition/lib/competition-dates'
import { getCompetitionPath } from '@/entities/competition/lib/competition-slug'
import {
  FEATURED_MOBILE_POSTER_DEFAULT,
  getFeaturedMobilePosterUrl,
} from '@/entities/competition/lib/featured-card-media'
import { partnerSolidCtaStyle } from '@/widgets/partners/partner-solid-cta-style'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export function CurrentTasks() {
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const FETCH_TIMEOUT_MS = 8000
  useEffect(() => {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

    const loadCompetitions = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/competitions', { signal: controller.signal })
        if (response.ok) {
          const data = await response.json()
          setCompetitions(data)
        }
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error('Error loading competitions:', error)
        }
      } finally {
        clearTimeout(timeoutId)
        setIsLoading(false)
      }
    }
    loadCompetitions()
    return () => {
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [])

  const featuredCompetition = filterHomepageCompetitions(competitions)[0]
  const mobilePosterUrl = featuredCompetition
    ? getFeaturedMobilePosterUrl(featuredCompetition)
    : FEATURED_MOBILE_POSTER_DEFAULT
  const competitionHref = featuredCompetition
    ? getCompetitionPath(featuredCompetition)
    : '/competitions'

  return (
    <section className="current-tasks">
      <div className="current-tasks__glow current-tasks__glow--desktop" aria-hidden />
      <div className="current-tasks__glow current-tasks__glow--mobile" aria-hidden />

      <div className="current-tasks__inner">
        <h2 className={`current-tasks__title ${interTight.className}`}>
          Competitions и задачи
        </h2>

        <p className="current-tasks__subtitle">
          Присоединяйтесь к решению реальных разных задач и соревнуйтесь
          <br />
          с лучшими специалистами
        </p>

        {/* Мобилка — макет Figma 2275:7074 */}
        <div className="current-tasks__mobile">
          {isLoading ? (
            <p className="current-tasks__loading">Loading...</p>
          ) : featuredCompetition ? (
            <>
              <Link
                href={competitionHref}
                className="current-tasks__poster current-tasks__poster--img"
                aria-label={featuredCompetition.title}
              >
                <CompetitionAdjustedImage
                  src={mobilePosterUrl}
                  slot="homepageMobile"
                  adjustments={featuredCompetition.imageAdjustments}
                  className="h-full w-full"
                />
              </Link>

              <h3 className={`current-tasks__comp-title ${interTight.className}`}>
                {featuredCompetition.title}
              </h3>

              <Link href={competitionHref} className="current-tasks__cta-link">
                <span className="current-tasks__cta-btn current-tasks__cta-btn--gradient">
                  Посмотреть
                </span>
              </Link>
            </>
          ) : null}
        </div>

        {/* Десктоп / планшет */}
        <div className="current-tasks__desktop">
          <div className="current-tasks__card-wrap">
            {isLoading ? (
              <p className="current-tasks__card-placeholder">Loading...</p>
            ) : featuredCompetition ? (
              <FeaturedCompetitionCard
                competition={featuredCompetition}
                desktopImageSlot="homepageDesktop"
              />
            ) : null}
          </div>

          <div className="current-tasks__cta">
            <Link href="/competitions" className="current-tasks__cta-all" style={partnerSolidCtaStyle}>
              Посмотреть все задачи
            </Link>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .current-tasks {
          position: relative;
          background: #000;
          padding: 100px 20px;
          overflow: hidden;
          box-sizing: border-box;
        }

        .current-tasks__glow {
          position: absolute;
          pointer-events: none;
        }

        .current-tasks__glow--mobile {
          display: none;
        }

        .current-tasks__glow--desktop {
          width: 2802.524px;
          height: 432.662px;
          left: calc(50% + 104px);
          top: calc(50% + 26px);
          transform: translate(-50%, -50%) rotate(-9.847deg);
          border-radius: 2802.524px;
          opacity: 0.43;
          background: radial-gradient(
            137.91% 120.61% at 0.01% 50.94%,
            rgba(255, 247, 235, 0.27) 0%,
            rgba(254, 218, 59, 0.27) 11.54%,
            rgba(239, 85, 65, 0.27) 43.75%,
            rgba(128, 31, 219, 0.27) 80.77%,
            rgba(51, 22, 86, 0) 100%
          );
          filter: blur(80px);
        }

        .current-tasks__inner {
          position: relative;
          z-index: 1;
          max-width: 1130px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          width: 100%;
          box-sizing: border-box;
        }

        .current-tasks__title {
          color: #fff;
          font-size: clamp(32px, 5vw, 52px);
          font-weight: 400;
          line-height: 1.08;
          letter-spacing: -1.04px;
          text-align: center;
          margin: 0;
          width: 100%;
        }

        .current-tasks__subtitle {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          text-align: center;
          margin: 0 0 36px;
          max-width: 600px;
        }

        .current-tasks__mobile {
          display: none;
        }

        .current-tasks__desktop {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          width: 100%;
        }

        .current-tasks__card-wrap {
          display: flex;
          justify-content: center;
          width: 100%;
          max-width: 1130px;
          padding: 0 16px;
          box-sizing: border-box;
        }

        .current-tasks__card-placeholder,
        .current-tasks__loading {
          margin: 0;
          padding: 80px 24px;
          width: 100%;
          max-width: 1130px;
          text-align: center;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          line-height: 24px;
        }

        .current-tasks__cta {
          margin-top: 48px;
        }

        .current-tasks__cta-link {
          text-decoration: none;
        }

        .current-tasks__cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: none;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          transition: opacity 0.2s ease;
          box-sizing: border-box;
        }

        .current-tasks__cta-all {
          transition: opacity 0.2s ease;
        }

        .current-tasks__cta-all:hover {
          opacity: 0.92;
        }

        @media (max-width: 639px) {
          .current-tasks {
            padding: 60px 0 80px;
          }

          .current-tasks__glow--desktop {
            display: none;
          }

          .current-tasks__glow--mobile {
            display: block;
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 422px;
            transform: scaleY(-1) rotate(180deg);
            background: url('/current-tasks/glow-mobile.svg') center / cover no-repeat;
            pointer-events: none;
          }

          .current-tasks__inner {
            gap: 0;
            padding: 0 20px;
            align-items: stretch;
          }

          .current-tasks__title {
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
            margin-bottom: 24px;
            max-width: none;
            width: 100%;
            text-align: center;
          }

          .current-tasks__subtitle {
            display: none;
          }

          .current-tasks__desktop {
            display: none;
          }

          .current-tasks__mobile {
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            gap: 20px;
          }

          .current-tasks__poster {
            display: block;
            width: 260px;
            height: 345px;
            flex-shrink: 0;
            border-radius: 4px;
            border: 1px solid #fdb938;
            overflow: hidden;
            background-size: cover;
            background-position: center center;
            background-repeat: no-repeat;
            box-shadow:
              0 74px 10.5px rgba(255, 255, 255, 0),
              0 47px 9.5px rgba(255, 255, 255, 0.01),
              0 27px 8px rgba(255, 255, 255, 0.03),
              0 12px 6px rgba(255, 255, 255, 0.04),
              0 3px 3px rgba(255, 255, 255, 0.05);
            text-decoration: none;
          }

          .current-tasks__comp-title {
            color: #fff;
            font-size: 24px;
            font-weight: 400;
            line-height: 1.1;
            letter-spacing: -0.48px;
            text-align: center;
            margin: 0;
            max-width: 305px;
            word-break: break-word;
          }

          .current-tasks__cta-link {
            margin-top: 4px;
          }

          .current-tasks__cta-btn--gradient {
            width: 260px;
            height: 42px;
            padding: 10px 12px;
            border-radius: 8px;
            background: linear-gradient(
              306.83deg,
              #feda3b -2.67%,
              #ef5541 38.9%,
              #801fdb 77.17%,
              #7e2a89 98.46%
            );
            color: #fff;
            font-size: 14px;
            font-weight: 500;
            line-height: 20px;
            letter-spacing: -0.056px;
          }

          .current-tasks__cta-btn--gradient:hover {
            opacity: 0.92;
          }

          .current-tasks__loading {
            padding: 40px 0;
            font-size: 14px;
          }
        }
      `}</style>
    </section>
  )
}
