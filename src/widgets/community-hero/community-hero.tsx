'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSession } from 'next-auth/react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import type { BugBountyCatalogCard } from '@/shared/lib/bug-bounty/catalog'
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

const HERO_FOOTNOTE =
  '*Bug bounty (from bug — a flaw, bounty — a reward)'

const REGISTER_AUTH_HREF = buildAuthHref({ mode: 'register', callbackUrl: '/bugbounty' })
const LOGIN_AUTH_HREF = buildAuthHref({ callbackUrl: '/bugbounty' })

function scrollToActiveHunt() {
  const isDesktop = window.matchMedia('(min-width: 768px)').matches
  const target = document.getElementById(isDesktop ? 'active-hunt-desktop' : 'active-hunt-mobile')
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function computeHeroStats(cards: BugBountyCatalogCard[]) {
  const active = cards.filter((c) => c.seasonStatus === 'active')
  return {
    activeCompetitions: active.length,
    participants: active.reduce((sum, c) => sum + c.participantsCount, 0),
    prizeRubles: active.reduce((sum, c) => sum + parseRewardRubles(c.reward), 0),
  }
}

function HeroStats({ stats }: { stats: { activeCompetitions: number; participants: number; prizeRubles: number } }) {
  return (
    <>
      <div className="hero-stat">
        <img src={ICON_ACTIVE_COMPETITION} alt="" width={24} height={24} className="hero-stat-icon" aria-hidden />
        <span className="hero-stat-value">{formatActiveCompetitionsLabel(stats.activeCompetitions)}</span>
      </div>
      <div className="hero-stat">
        <img src={ICON_PERSON} alt="" width={26} height={26} className="hero-stat-icon" aria-hidden />
        <span className="hero-stat-value">{formatParticipantsLabel(stats.participants)}</span>
      </div>
      <div className="hero-stat">
        <img src={ICON_PRIZE} alt="" width={26} height={26} className="hero-stat-icon" aria-hidden />
        <span className="hero-stat-value">{formatPrizeFundLabel(stats.prizeRubles)}</span>
      </div>
    </>
  )
}

export function CommunityHero() {
  const { data: session } = useSession()
  const isAuthenticated = Boolean(session?.user)
  const [cards, setCards] = useState<BugBountyCatalogCard[] | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/bug-bounty/catalog')
        if (!res.ok) return
        const data = (await res.json()) as { cards: BugBountyCatalogCard[] }
        if (!cancelled) setCards(data.cards)
      } catch {
        /* hero stats stay empty until load */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(() => (cards ? computeHeroStats(cards) : null), [cards])

  return (
    <>
      {/* ===== MOBILE (<768px) ===== */}
      <section className="mobile-hero">
        <div className="mobile-hero-content">
          <h1 className={`mobile-hero-title ${interTight.className}`}>Bug Bounty</h1>
          <p className="mobile-hero-description">
            We open the platform so you can find what we may have missed, and we turn your reports into
            product improvements.
          </p>
        </div>

        <div className="mobile-hero-image-wrapper">
          <Image
            src="/hero-blocks/BG3.webp"
            alt="Bug Bounty"
            width={1536}
            height={1024}
            className="mobile-hero-image"
            priority
          />
        </div>

        {stats ? (
          <div className="mobile-hero-stats" aria-label="Bug bounty program statistics">
            <HeroStats stats={stats} />
          </div>
        ) : null}

        <div className="mobile-hero-cta-row">
          {isAuthenticated ? (
            <button type="button" className="mobile-hero-participate-btn" onClick={scrollToActiveHunt}>
              Participate
            </button>
          ) : (
            <Link href={LOGIN_AUTH_HREF} className="mobile-hero-participate-btn">
              Participate
            </Link>
          )}
        </div>

        <style jsx>{`
          .mobile-hero {
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: stretch;
            width: 100%;
            background-color: #000;
            overflow: hidden;
          }

          @media (min-width: 768px) {
            .mobile-hero {
              display: none;
            }
          }

          .mobile-hero-content {
            position: relative;
            z-index: 2;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 24px;
            width: 100%;
            max-width: none;
            padding: 100px 20px 10px;
            box-sizing: border-box;
          }

          .mobile-hero-title {
            color: #fff;
            font-family: 'Inter Tight', sans-serif;
            font-size: 40px;
            font-weight: 400;
            line-height: 1.1;
            letter-spacing: -0.8px;
            margin: 0;
          }

          .mobile-hero-description {
            color: rgba(255, 255, 255, 0.72);
            font-family: 'Inter', sans-serif;
            font-size: 16px;
            font-weight: 400;
            line-height: 24px;
            letter-spacing: -0.128px;
            margin: 0;
          }

          .mobile-hero-cta-row {
            width: 100%;
            margin-top: 24px;
            padding: 0 20px;
            box-sizing: border-box;
          }

          .mobile-hero :global(.mobile-hero-register-btn),
          .mobile-hero :global(.mobile-hero-participate-btn) {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            height: 42px;
            padding: 16px 24px;
            border: none;
            border-radius: 8px;
            background: linear-gradient(
              305deg,
              #feda3b -2.67%,
              #ef5541 38.9%,
              #801fdb 77.17%,
              #7e2a89 98.46%
            );
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 17px;
            font-weight: 600;
            line-height: 24px;
            letter-spacing: -0.204px;
            text-decoration: none;
            box-sizing: border-box;
            cursor: pointer;
            -webkit-appearance: none;
            appearance: none;
            transition: opacity 0.2s ease;
          }

          .mobile-hero :global(.mobile-hero-register-btn:hover),
          .mobile-hero :global(.mobile-hero-participate-btn:hover) {
            opacity: 0.92;
          }

          .mobile-hero-stats {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 6px;
            width: 100%;
            padding: 10px 20px;
            box-sizing: border-box;
          }

          .mobile-hero-image-wrapper {
            position: relative;
            width: 100%;
            height: 350px;
            overflow: hidden;
          }

          .mobile-hero-image-wrapper :global(.mobile-hero-image) {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 100%;
            max-width: none;
            height: auto;
            object-fit: contain;
          }

          .mobile-hero-stats :global(.hero-stat) {
            display: flex;
            align-items: center;
            gap: 10px;
            height: 33px;
          }

          .mobile-hero-stats :global(.hero-stat-icon) {
            flex-shrink: 0;
          }

          .mobile-hero-stats :global(.hero-stat-value) {
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 24px;
            font-weight: 400;
            line-height: 56px;
            letter-spacing: -0.48px;
            white-space: nowrap;
          }
        `}</style>
      </section>

      {/* ===== DESKTOP (>=768px) ===== */}
      <section className="desktop-hero">
        <div className="desktop-hero-bg" aria-hidden />

        <div className="desktop-text-content">
          <h1 className={`desktop-hero-title ${interTight.className}`}>Bug Bounty</h1>
          <p className="desktop-hero-description">
            We open the platform so you can find what we may have missed, and we turn your reports into
            product improvements.
          </p>

          {stats ? (
            <div className="desktop-hero-stats" aria-label="Bug bounty program statistics">
              <HeroStats stats={stats} />
            </div>
          ) : null}

          <p className="desktop-hero-footnote">{HERO_FOOTNOTE}</p>

          <div className="desktop-hero-cta-row">
            {isAuthenticated ? (
              <div className="desktop-hero-cta-btn-wrap">
                <button type="button" className="desktop-hero-participate-btn" onClick={scrollToActiveHunt}>
                  Participate
                </button>
              </div>
            ) : (
              <Link href={REGISTER_AUTH_HREF} className="desktop-hero-register-btn">
                Sign up
              </Link>
            )}
          </div>
        </div>

        <style jsx>{`
          .desktop-hero {
            position: relative;
            display: none;
            flex-direction: column;
            align-items: flex-start;
            justify-content: flex-start;
            align-self: stretch;
            width: 100%;
            height: auto;
            min-height: 750px;
            padding: 40px 40px 40px max(40px, (100% - 1130px) / 2);
            gap: 50px;
            background-color: #000;
            overflow: visible;
          }

          @media (min-width: 768px) {
            .desktop-hero {
              display: flex;
            }
          }

          .desktop-hero-bg {
            position: absolute;
            inset: 0;
            opacity: 1;
            background-image: url('/hero-blocks/hero-block4.webp');
            background-size: cover;
            background-position: 85% center;
            background-repeat: no-repeat;
            pointer-events: none;
            transform: scale(0.93);
            transform-origin: right center;
          }

          .desktop-text-content {
            position: relative;
            z-index: 2;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 24px;
            width: 100%;
            max-width: 750px;
            margin-top: 212px;
          }

          .desktop-hero-title {
            color: #fff;
            font-family: 'Inter Tight', sans-serif;
            font-size: 52px;
            font-style: normal;
            font-weight: 400;
            line-height: 56px;
            letter-spacing: -1.04px;
            margin: 0;
          }

          .desktop-hero-description {
            width: 100%;
            max-width: 515px;
            color: rgba(255, 255, 255, 0.72);
            font-family: 'Inter', sans-serif;
            font-size: 17px;
            font-style: normal;
            font-weight: 400;
            line-height: 24px;
            letter-spacing: -0.17px;
            margin: 0;
          }

          .desktop-hero-cta-row {
            width: 100%;
            box-sizing: border-box;
          }

          .desktop-hero-cta-btn-wrap {
            display: inline-block;
            position: relative;
            vertical-align: top;
          }

          .desktop-hero-cta-btn-wrap::before {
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

          .desktop-hero-cta-btn-wrap :global(.desktop-hero-participate-btn) {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            margin: 0;
          }

          .desktop-text-content :global(.desktop-hero-register-btn),
          .desktop-text-content :global(.desktop-hero-participate-btn) {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: auto;
            height: auto;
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
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 17px;
            font-weight: 600;
            line-height: 24px;
            letter-spacing: -0.204px;
            text-decoration: none;
            box-sizing: border-box;
            cursor: pointer;
            -webkit-appearance: none;
            appearance: none;
            white-space: nowrap;
            transition: opacity 0.2s ease;
          }

          .desktop-text-content :global(.desktop-hero-register-btn:hover),
          .desktop-text-content :global(.desktop-hero-participate-btn:hover) {
            opacity: 0.92;
          }

          .desktop-hero-stats {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }

          .desktop-hero-stats :global(.hero-stat) {
            display: flex;
            align-items: center;
            gap: 12px;
            flex-shrink: 0;
            height: 34px;
          }

          .desktop-hero-stats :global(.hero-stat-icon) {
            flex-shrink: 0;
            display: block;
          }

          .desktop-hero-stats :global(.hero-stat-value) {
            display: flex;
            align-items: center;
            height: 34px;
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 24px;
            font-style: normal;
            font-weight: 400;
            line-height: 34px;
            letter-spacing: -0.48px;
            white-space: nowrap;
          }

          .desktop-hero-footnote {
            margin: 0;
            max-width: 353px;
            color: rgba(255, 255, 255, 0.56);
            font-family: 'Inter', sans-serif;
            font-size: 16px;
            font-weight: 500;
            line-height: 24px;
            letter-spacing: -0.192px;
          }

          @media (min-width: 1024px) {
            .desktop-hero {
              height: 852px;
              min-height: 852px;
              padding: 278px 40px 422px max(40px, (100% - 1130px) / 2);
              gap: 50px;
            }

            .desktop-text-content {
              margin-top: 0;
            }

            .desktop-hero-title {
              font-size: 62px;
              line-height: 64px;
              letter-spacing: -1.24px;
            }

            .desktop-hero-footnote {
              font-size: 18px;
              line-height: 24px;
              letter-spacing: -0.216px;
            }
          }
        `}</style>
      </section>
    </>
  )
}
