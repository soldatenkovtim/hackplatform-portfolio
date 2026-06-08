'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import type { Competition } from '@/entities/competition'
import { filterActiveCompetitions } from '@/entities/competition/lib/competition-dates'
import {
  formatActiveCompetitionsLabel,
  formatParticipantsLabel,
  formatPrizeFundLabel,
  parseRewardRubles,
} from '@/shared/lib/hero-stats-format'
import { buildAuthHref } from '@/shared/lib/auth-routes'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const ICON_ACTIVE_COMPETITION = '/icons/integrations/activecompetition-bugbounty.svg'
const ICON_PERSON = '/icons/collab/person-bugbounty.svg'
const ICON_PRIZE = '/icons/prize-bugbounty.svg'

function computeHeroStats(competitions: Competition[]) {
  const active = filterActiveCompetitions(competitions)
  return {
    activeCompetitions: active.length,
    participants: active.reduce((sum, c) => sum + (c.participantsCount ?? 0), 0),
    prizeRubles: active.reduce((sum, c) => sum + parseRewardRubles(c.prize ?? ''), 0),
  }
}

interface CompetitionsHeroProps {
  /** null — данные ещё грузятся */
  competitions: Competition[] | null
}

const REGISTER_AUTH_HREF = buildAuthHref({ mode: 'register', callbackUrl: '/competitions' })
const LOGIN_AUTH_HREF = buildAuthHref({ callbackUrl: '/competitions' })

export function CompetitionsHero({ competitions }: CompetitionsHeroProps) {
  const { data: session } = useSession()
  const isAuthenticated = Boolean(session?.user)

  const stats = useMemo(
    () => (competitions !== null ? computeHeroStats(competitions) : null),
    [competitions],
  )

  const handleParticipateClick = () => {
    const target = document.getElementById('active-competitions')
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className="competitions-hero">
      <div className="hero-bg" aria-hidden />

      <div className="hero-inner">
        <div className="text-content">
          <h1 className={`hero-title ${interTight.className}`}>Competitions</h1>
          <p className="hero-description">
            <span className="hero-description-copy hero-description-copy--mobile">
              Grow your data analysis skills
              <br aria-hidden />
              on real-world cases and earn rewards
              <br aria-hidden />
              for the best solutions
            </span>
            <span className="hero-description-copy hero-description-copy--desktop">
              Grow your data analysis skills on real-world cases
              <br aria-hidden />
              and earn rewards for the best solutions
            </span>
          </p>

          {stats ? (
            <div className="hero-stats hero-stats--desktop" aria-label="Competition statistics">
              <div className="hero-stat">
                <img
                  src={ICON_ACTIVE_COMPETITION}
                  alt=""
                  width={24}
                  height={24}
                  className="hero-stat-icon hero-stat-icon--competition"
                  aria-hidden
                />
                <span className="hero-stat-value hero-stat-value--competition">
                  {formatActiveCompetitionsLabel(stats.activeCompetitions)}
                </span>
              </div>

              <div className="hero-stat">
                <img
                  src={ICON_PERSON}
                  alt=""
                  width={26}
                  height={26}
                  className="hero-stat-icon hero-stat-icon--person"
                  aria-hidden
                />
                <span className="hero-stat-value hero-stat-value--participants">
                  {formatParticipantsLabel(stats.participants)}
                </span>
              </div>

              <div className="hero-stat">
                <img
                  src={ICON_PRIZE}
                  alt=""
                  width={26}
                  height={26}
                  className="hero-stat-icon hero-stat-icon--prize"
                  aria-hidden
                />
                <span className="hero-stat-value hero-stat-value--prize">
                  {formatPrizeFundLabel(stats.prizeRubles)}
                </span>
              </div>
            </div>
          ) : null}

          <div className="hero-cta-row">
            {/* Mobile (<640px): всегда «Участвовать»; гость → вход/регистрация, юзер → скролл */}
            <div className="hero-cta-mobile">
              {isAuthenticated ? (
                <button type="button" className="hero-participate-btn" onClick={handleParticipateClick}>
                  Participate
                </button>
              ) : (
                <Link href={LOGIN_AUTH_HREF} className="hero-participate-btn">
                  Participate
                </Link>
              )}
            </div>

            {/* Desktop (≥640px): unchanged */}
            <div className="hero-cta-desktop">
              {isAuthenticated ? (
                <div className="hero-cta-btn-wrap">
                  <button type="button" className="hero-participate-btn" onClick={handleParticipateClick}>
                    Participate
                  </button>
                </div>
              ) : (
                <Link href={REGISTER_AUTH_HREF} className="hero-register-btn">
                  Sign up
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="hero-image-mobile" aria-hidden>
        <img
          src="/hero-blocks/BG2.webp"
          alt=""
          className="hero-image-mobile-img"
        />
      </div>


      <style jsx global>{`
        /* ПК — 1:1 как .hero-register-btn на главной */
        .competitions-hero .hero-register-btn,
        .competitions-hero .hero-participate-btn {
          display: inline-flex;
          box-sizing: border-box;
          justify-content: center;
          align-items: center;
          width: auto;
          height: auto;
          margin: 0;
          padding: var(--spacing-m, 16px) var(--spacing-xl, 24px);
          border: none;
          border-radius: var(--radius-buttonL, 12px);
          background: var(
            --Marketing-Gradient-BG-01,
            linear-gradient(
              305deg,
              var(--gradients-bg-01-start, #feda3b) -2.67%,
              var(--gradients-bg-01-middle1, #ef5541) 38.9%,
              var(--gradients-bg-01-middle2, #801fdb) 77.17%,
              var(--gradients-bg-01-end, #7e2a89) 98.46%
            )
          );
          text-decoration: none;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          position: relative;
          z-index: 2;
          flex-shrink: 0;
          white-space: nowrap;
          cursor: pointer;
          -webkit-appearance: none;
          appearance: none;
        }

        .competitions-hero .hero-register-btn:hover,
        .competitions-hero .hero-participate-btn:hover {
          opacity: 0.92;
        }

        @media (max-width: 639px) {
          .competitions-hero .hero-register-btn,
          .competitions-hero .hero-participate-btn {
            display: flex;
            width: 100%;
            height: 42px;
            padding: 16px 24px;
            border-radius: 8px;
            background: linear-gradient(
              305deg,
              #feda3b -2.67%,
              #ef5541 38.9%,
              #801fdb 77.17%,
              #7e2a89 98.46%
            );
          }
        }
      `}</style>

      <style jsx>{`
        .competitions-hero {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          width: 100%;
          min-height: 0;
          background-color: #000;
          overflow: hidden;
        }

        .hero-bg {
          display: none;
        }

        .hero-image-mobile {
          position: relative;
          z-index: 1;
          width: 100%;
          height: 350px;
          flex-shrink: 0;
          overflow: hidden;
        }

        .hero-image-mobile::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 120px;
          background: linear-gradient(to bottom, transparent, #000);
          pointer-events: none;
        }

        .hero-image-mobile-img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center center;
          pointer-events: none;
        }

        .hero-inner {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          align-items: flex-start;
          width: 100%;
          max-width: none;
          min-height: 0;
          padding: 100px 20px 10px;
          box-sizing: border-box;
          flex-shrink: 0;
        }

        .text-content {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 24px;
          width: 100%;
          box-sizing: border-box;
        }

        .hero-title {
          color: #fff;
          font-size: 40px;
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: -0.8px;
          margin: 0;
        }

        .hero-description {
          width: 100%;
          max-width: none;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          margin: 0;
        }

        .hero-description-copy--desktop {
          display: none;
        }

        .hero-description-copy--mobile {
          display: block;
        }

        .hero-cta-row {
          width: 100%;
          box-sizing: border-box;
        }

        .hero-cta-mobile {
          display: block;
          width: 100%;
        }

        .hero-cta-desktop {
          display: none;
        }


        .hero-stats {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
        }

        .hero-stats--desktop {
          display: none;
        }

        .hero-stat {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
          height: 34px;
        }

        .hero-stat-icon {
          flex-shrink: 0;
          display: block;
        }

        .hero-stat-icon--competition {
          width: 24px;
          height: 24px;
          aspect-ratio: 1 / 1;
        }

        .hero-stat-icon--person,
        .hero-stat-icon--prize {
          width: 26px;
          height: 26px;
          aspect-ratio: 1 / 1;
        }

        .hero-stat-value {
          display: flex;
          align-items: center;
          height: 34px;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 400;
          line-height: 34px;
          letter-spacing: -0.48px;
          white-space: nowrap;
        }

        @media (min-width: 640px) {
          .competitions-hero {
            align-items: flex-start;
            min-height: 600px;
            background-color: #0d0512;
            overflow-x: clip;
            overflow-y: visible;
          }

          .hero-bg {
            display: block;
            position: absolute;
            left: 0;
            right: 0;
            top: -80px;
            bottom: 0;
            height: auto;
            background-image: url('/hero-blocks/hero-block2.webp');
            background-size: cover;
            background-position: center center;
            background-repeat: no-repeat;
            pointer-events: none;
          }

          .hero-image-mobile {
            display: none;
          }

          .hero-inner {
            max-width: none;
            padding: 222px 24px 64px 24px;
            min-height: 650px;
          }

          .text-content {
            gap: 24px;
            width: 100%;
            max-width: 750px;
          }

          .hero-title {
            font-size: 48px;
            line-height: 52px;
            letter-spacing: -0.96px;
          }

          .hero-description {
            max-width: 515px;
            font-size: 16px;
            line-height: 24px;
            letter-spacing: -0.16px;
          }

          .hero-description-copy--mobile {
            display: none;
          }

          .hero-description-copy--desktop {
            display: block;
          }

          .hero-cta-mobile {
            display: none;
          }

          .hero-cta-desktop {
            display: block;
          }

          .hero-cta-btn-wrap {
            display: inline-block;
            position: relative;
            vertical-align: top;
          }

          .hero-cta-btn-wrap::before {
            content: 'Sign up';
            visibility: hidden;
            display: block;
            font-family: 'Inter', sans-serif;
            font-size: 17px;
            font-weight: 600;
            line-height: 24px;
            letter-spacing: -0.204px;
            padding: var(--spacing-m, 16px) var(--spacing-xl, 24px);
            white-space: nowrap;
          }

          .hero-cta-btn-wrap :global(.hero-participate-btn) {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            margin: 0;
          }

          .hero-stats--desktop {
            display: flex;
          }

          .hero-stats--mobile {
            display: none;
          }
        }

        @media (min-width: 768px) {
          .competitions-hero {
            min-height: 750px;
          }

          .hero-inner {
            padding: 40px 40px 40px max(40px, (100% - 1130px) / 2);
            min-height: 750px;
          }

          .text-content {
            margin-top: 212px;
          }

          .hero-title {
            font-size: 52px;
            line-height: 56px;
            letter-spacing: -1.04px;
          }

          .hero-description {
            font-size: 17px;
            line-height: 24px;
            letter-spacing: -0.17px;
          }
        }

        @media (min-width: 1024px) {
          .competitions-hero {
            min-height: 852px;
            height: 852px;
          }

          .hero-inner {
            min-height: 852px;
            height: 852px;
            padding: 278px 40px 422px max(40px, (100% - 1130px) / 2);
          }

          .text-content {
            margin-top: 0;
          }

          .hero-title {
            font-size: 62px;
            line-height: 64px;
            letter-spacing: -1.24px;
          }
        }

        @media (max-width: 639px) {
          .hero-description-copy--desktop br {
            display: none;
          }

          .hero-cta-btn-wrap {
            display: block;
            width: 100%;
          }

          .hero-cta-btn-wrap::before {
            display: none;
          }

          .hero-cta-btn-wrap :global(.hero-participate-btn) {
            position: static;
            width: 100%;
            height: 42px;
          }
        }
      `}</style>
    </section>
  )
}
