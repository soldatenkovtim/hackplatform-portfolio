'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { getPartnerById } from '@/entities/partner/data'
import type { Vacancy } from '@/entities/partner/types'
import { PartnerVacancies } from '@/entities/partner'
import { PartnerDetailHero } from '@/widgets'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

type FinamAchievementCard = {
  heading: string
  sub: string
  subClassName?: string
  images: { src: string; width: string; left: string }[]
  cardClassName?: string
}

const OAUTH_ACHIEVEMENTS: FinamAchievementCard[] = [
  {
    heading: 'A leading',
    sub: 'Premium broker in the market',
    images: [
      { src: '/partners/finam/card1-watch-bg1.png', width: '120.91%', left: '-8.75%' },
      { src: '/partners/finam/card1-watch-bg2.png', width: '121.49%', left: '-21.52%' },
    ],
    cardClassName: 'fa-card--top',
  },
  {
    heading: 'More than',
    sub: '30 years in the market',
    images: [{ src: '/partners/finam/card2-30plus.png', width: '100%', left: '0.06%' }],
    cardClassName: 'fa-card--top',
  },
  {
    heading: 'A broad',
    sub: 'Office network across the region',
    images: [{ src: '/partners/finam/card3-globe.png', width: '141.32%', left: '-20.61%' }],
    cardClassName: 'fa-card--bottom fa-card--flex',
  },
  {
    heading: 'Active',
    sub: 'Investment in algorithmic trading technology',
    subClassName: 'fa-card__sub--narrow',
    images: [{ src: '/partners/finam/card4-chip.png', width: '121.6%', left: '-9.75%' }],
    cardClassName: 'fa-card--bottom fa-card--fixed fa-card--fixed-2',
  },
  {
    heading: 'Modern',
    sub: 'Trading platforms',
    images: [{ src: '/partners/finam/card5-monitor.png', width: '162.27%', left: '-39%' }],
    cardClassName: 'fa-card--bottom fa-card--fixed fa-card--fixed-3',
  },
]

const OAUTH_SLIDER_GAP = 0

function FinamAchievementCardView({
  card,
  className = '',
  variant = 'desktop',
}: {
  card: FinamAchievementCard
  className?: string
  variant?: 'desktop' | 'slide'
}) {
  const layoutClass = variant === 'desktop' ? (card.cardClassName ?? '') : ''

  return (
    <div className={`fa-card ${layoutClass} ${className}`.trim()}>
      <div className="fa-card__bg" aria-hidden>
        {card.images.map((image) => (
          <img
            key={image.src}
            src={image.src}
            alt=""
            className="fa-card__bg-img"
            style={{ width: image.width, left: image.left }}
          />
        ))}
        <div className="fa-card__overlay" />
      </div>
      <div className="fa-card__text">
        <h3 className="fa-card__heading">{card.heading}</h3>
        <p className={`fa-card__sub ${card.subClassName ?? ''}`.trim()}>{card.sub}</p>
      </div>
    </div>
  )
}

function FinamAchievementsSection() {
  const sliderRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const SLIDE_W = 310
  const SLIDE_GAP = 16

  const handleSliderScroll = useCallback(() => {
    const el = sliderRef.current
    if (!el) return
    const idx = Math.round(el.scrollLeft / (SLIDE_W + SLIDE_GAP))
    setActiveIndex(Math.min(Math.max(idx, 0), OAUTH_ACHIEVEMENTS.length - 1))
  }, [])

  const scrollTo = (i: number) => {
    sliderRef.current?.scrollTo({ left: i * (SLIDE_W + SLIDE_GAP), behavior: 'smooth' })
    setActiveIndex(i)
  }

  return (
    <section className="fa-section">
      <div className="fa-glow" aria-hidden />

      <div className="fa-container">
        <h2 className={`${interTight.className} fa-title`}>Achievements</h2>

        {/* Desktop grid */}
        <div className="fa-desktop">
          <div className="fa-row fa-row--top">
            {OAUTH_ACHIEVEMENTS.slice(0, 2).map((c) => (
              <FinamAchievementCardView key={c.heading} card={c} />
            ))}
          </div>
          <div className="fa-row fa-row--bottom">
            {OAUTH_ACHIEVEMENTS.slice(2).map((c) => (
              <FinamAchievementCardView key={c.heading} card={c} />
            ))}
          </div>
        </div>

        {/* Mobile slider */}
        <div className="fa-mob">
          <div
            ref={sliderRef}
            className="fa-mob-track"
            onScroll={handleSliderScroll}
            style={{
              display: 'flex',
              gap: `${SLIDE_GAP}px`,
              overflowX: 'auto',
              scrollSnapType: 'x mandatory',
              WebkitOverflowScrolling: 'touch',
              paddingLeft: `calc(50% - ${SLIDE_W / 2}px)`,
              paddingRight: `calc(50% - ${SLIDE_W / 2}px)`,
            }}
          >
            {OAUTH_ACHIEVEMENTS.map((card) => (
              <div
                key={card.heading}
                style={{
                  flex: `0 0 ${SLIDE_W}px`,
                  width: `${SLIDE_W}px`,
                  height: '360px',
                  position: 'relative',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  padding: '30px',
                  boxSizing: 'border-box',
                  scrollSnapAlign: 'center',
                  scrollSnapStop: 'always',
                }}
              >
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', borderRadius: '8px' }}>
                  {card.images.map((img) => (
                    <img
                      key={img.src}
                      src={img.src}
                      alt=""
                      style={{ position: 'absolute', top: 0, left: img.left, width: img.width, height: '100%', maxWidth: 'none', objectFit: 'cover' }}
                    />
                  ))}
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(65,65,65,0.2)', borderRadius: '8px' }} />
                </div>
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '18px', lineHeight: '22px', letterSpacing: '-0.24px', color: '#fff' }}>
                    {card.heading}
                  </h3>
                  <p style={{ margin: 0, fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: '14px', lineHeight: '20px', letterSpacing: '-0.084px', color: '#a4a4b2' }}>
                    {card.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '20px' }}>
            {OAUTH_ACHIEVEMENTS.map((card, i) => (
              <button
                key={card.heading}
                type="button"
                onClick={() => scrollTo(i)}
                style={{
                  width: activeIndex === i ? '24px' : '6px',
                  height: '6px',
                  padding: 0,
                  border: 'none',
                  borderRadius: '999px',
                  background: activeIndex === i
                    ? 'linear-gradient(90deg, #feda3b 0%, #ef5541 55%, #801fdb 100%)'
                    : 'rgba(255,255,255,0.24)',
                  cursor: 'pointer',
                  transition: 'width 0.2s ease, background 0.2s ease',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <style jsx global>{`
        .fa-section {
          position: relative;
          background-color: #000;
          padding: 80px 40px 100px;
          overflow: hidden;
        }
        .fa-glow {
          position: absolute;
          left: -98px;
          top: -6px;
          width: 582px;
          height: 374px;
          border-radius: 50%;
          background: radial-gradient(
            ellipse 90% 76% at 45% 45%,
            rgba(128, 31, 219, 0.35) 0%,
            rgba(128, 31, 219, 0.18) 38%,
            rgba(128, 31, 219, 0) 78%
          );
          filter: blur(82px);
          pointer-events: none;
        }
        .fa-container {
          position: relative;
          z-index: 1;
          max-width: 1130px;
          margin: 0 auto;
        }
        .fa-title {
          color: #fff;
          font-family: 'Inter Tight', sans-serif;
          font-weight: 400;
          font-size: 52px;
          line-height: 56px;
          letter-spacing: -1.04px;
          text-align: center;
          margin: 0 0 16px;
        }
        .fa-mob {
          display: none;
        }
        .fa-row {
          display: flex;
          gap: 16px;
          align-items: center;
        }
        .fa-row--top {
          margin-bottom: 16px;
        }
        .fa-card {
          position: relative;
          border-radius: 8px;
          overflow: hidden;
          box-sizing: border-box;
        }
        .fa-card--top {
          flex: 1 0 0;
          height: 438px;
          padding: 20px;
        }
        .fa-card--bottom {
          height: 444px;
        }
        .fa-card--flex {
          flex: 1 0 0;
          padding: 29px 20px;
        }
        .fa-card--fixed {
          flex: 0 0 366px;
          width: 366px;
        }
        .fa-card--fixed-2 {
          padding: 21px 38px 21px 20px;
        }
        .fa-card--fixed-3 {
          padding: 21px 20px;
        }
        .fa-card__bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          border-radius: 8px;
        }
        .fa-card__bg-img {
          position: absolute;
          top: 0;
          height: 100%;
          max-width: none;
          object-fit: cover;
        }
        .fa-card__overlay {
          position: absolute;
          inset: 0;
          background: rgba(65, 65, 65, 0.2);
          border-radius: 8px;
        }
        .fa-card__text {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .fa-card__heading {
          margin: 0;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: 28px;
          line-height: 32px;
          letter-spacing: -0.504px;
          color: #fff;
        }
        .fa-card__sub {
          margin: 0;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: 20px;
          line-height: 24px;
          letter-spacing: -0.28px;
          color: #a4a4b2;
        }
        .fa-card__sub--narrow {
          max-width: 292px;
        }

        .fa-mob-track {
          scrollbar-width: none;
        }
        .fa-mob-track::-webkit-scrollbar {
          display: none;
        }

        @media (max-width: 1024px) {
          .fa-section {
            padding: 60px 0 40px;
          }
          .fa-container {
            padding: 0 20px;
            box-sizing: border-box;
          }
          .fa-glow {
            left: 50%;
            top: 0;
            transform: translateX(-50%);
            width: 420px;
            height: 280px;
          }
          .fa-title {
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
            margin: 0 0 32px;
            max-width: none;
            width: 100%;
            text-align: left;
          }
          .fa-desktop {
            display: none;
          }
          .fa-mob {
            display: block;
          }
        }
      `}</style>
    </section>
  )
}

type VikingCard = {
  heading: string
  sub: string
  src: string
  imgWidth: string
  imgLeft: string
}

const VIKING_ACHIEVEMENTS: VikingCard[] = [
  { heading: 'More than', sub: '20 years in the market', src: '/partners/nordic-markets/card1-20plus.png', imgWidth: '100%', imgLeft: '0' },
  { heading: '#1', sub: 'in arbitrage solutions in the region', src: '/partners/nordic-markets/card2-pen.png', imgWidth: '100%', imgLeft: '0.05%' },
  { heading: 'Professional', sub: 'service for arbitrage strategies', src: '/partners/nordic-markets/card3-scales.png', imgWidth: '113.75%', imgLeft: '-6.87%' },
  { heading: 'Direct', sub: 'connectivity to exchange trading systems', src: '/partners/nordic-markets/card4-connector.png', imgWidth: '119.74%', imgLeft: '-7.74%' },
  { heading: 'Active', sub: 'development of educational programs', src: '/partners/nordic-markets/card5-cube.png', imgWidth: '112.88%', imgLeft: '-6.5%' },
]

function VikingAchievementsSection() {
  const sliderRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const SLIDE_W = 310
  const SLIDE_GAP = 16

  const handleSliderScroll = useCallback(() => {
    const el = sliderRef.current
    if (!el) return
    const idx = Math.round(el.scrollLeft / (SLIDE_W + SLIDE_GAP))
    setActiveIndex(Math.min(Math.max(idx, 0), VIKING_ACHIEVEMENTS.length - 1))
  }, [])

  const scrollTo = (i: number) => {
    sliderRef.current?.scrollTo({ left: i * (SLIDE_W + SLIDE_GAP), behavior: 'smooth' })
    setActiveIndex(i)
  }

  return (
    <section className="va-section">
      <div className="va-glow" aria-hidden />

      <div className="va-container">
        <h2 className={`${interTight.className} va-title`}>Achievements</h2>

        {/* Desktop grid */}
        <div className="va-desktop">
          <div className="va-row va-row--top">
            {VIKING_ACHIEVEMENTS.slice(0, 2).map((c) => (
              <div key={c.heading} className="va-card va-card--top">
                <div className="va-card__bg" aria-hidden>
                  <img src={c.src} alt="" className="va-card__bg-img" style={{ width: c.imgWidth, left: c.imgLeft }} />
                  <div className="va-card__overlay" />
                </div>
                <div className="va-card__text">
                  <h3 className="va-card__heading">{c.heading}</h3>
                  <p className="va-card__sub">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="va-row va-row--bottom">
            {VIKING_ACHIEVEMENTS.slice(2).map((c, i) => (
              <div key={c.heading} className={`va-card va-card--bottom ${i === 2 ? 'va-card--fixed' : 'va-card--flex'}`}>
                <div className="va-card__bg" aria-hidden>
                  <img src={c.src} alt="" className="va-card__bg-img" style={{ width: c.imgWidth, left: c.imgLeft }} />
                  <div className="va-card__overlay" />
                </div>
                <div className="va-card__text">
                  <h3 className="va-card__heading">{c.heading}</h3>
                  <p className="va-card__sub">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile slider */}
        <div className="va-mob">
          <div
            ref={sliderRef}
            className="va-mob-track"
            onScroll={handleSliderScroll}
            style={{
              display: 'flex',
              gap: `${SLIDE_GAP}px`,
              overflowX: 'auto',
              scrollSnapType: 'x mandatory',
              WebkitOverflowScrolling: 'touch',
              paddingLeft: `calc(50% - ${SLIDE_W / 2}px)`,
              paddingRight: `calc(50% - ${SLIDE_W / 2}px)`,
            }}
          >
            {VIKING_ACHIEVEMENTS.map((card) => (
              <div
                key={card.heading}
                style={{
                  flex: `0 0 ${SLIDE_W}px`,
                  width: `${SLIDE_W}px`,
                  height: '360px',
                  position: 'relative',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  padding: '30px',
                  boxSizing: 'border-box',
                  scrollSnapAlign: 'center',
                  scrollSnapStop: 'always',
                }}
              >
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', borderRadius: '8px' }}>
                  <img
                    src={card.src}
                    alt=""
                    style={{ position: 'absolute', top: 0, left: card.imgLeft, width: card.imgWidth, height: '100%', maxWidth: 'none', objectFit: 'cover' }}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(65,65,65,0.2)', borderRadius: '8px' }} />
                </div>
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '18px', lineHeight: '22px', letterSpacing: '-0.24px', color: '#fff' }}>
                    {card.heading}
                  </h3>
                  <p
                    className="va-card__sub-mob"
                    style={{ margin: 0, fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: '14px', lineHeight: '20px', letterSpacing: '-0.084px', color: '#a4a4b2' }}
                  >
                    {card.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '20px' }}>
            {VIKING_ACHIEVEMENTS.map((card, i) => (
              <button
                key={card.heading}
                type="button"
                onClick={() => scrollTo(i)}
                style={{
                  width: activeIndex === i ? '24px' : '6px',
                  height: '6px',
                  padding: 0,
                  border: 'none',
                  borderRadius: '999px',
                  background: activeIndex === i
                    ? 'linear-gradient(90deg, #feda3b 0%, #ef5541 55%, #801fdb 100%)'
                    : 'rgba(255,255,255,0.24)',
                  cursor: 'pointer',
                  transition: 'width 0.2s ease, background 0.2s ease',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .va-section {
          position: relative;
          background-color: #000;
          padding: 80px 40px 100px;
          overflow: hidden;
        }
        .va-glow {
          position: absolute;
          left: -98px;
          top: -6px;
          width: 582px;
          height: 374px;
          border-radius: 50%;
          background: radial-gradient(
            ellipse 90% 76% at 45% 45%,
            rgba(128, 31, 219, 0.35) 0%,
            rgba(128, 31, 219, 0.18) 38%,
            rgba(128, 31, 219, 0) 78%
          );
          filter: blur(82px);
          pointer-events: none;
        }
        .va-container {
          max-width: 1130px;
          margin: 0 auto;
        }
        .va-title {
          color: #FFF;
          font-family: 'Inter Tight', sans-serif;
          font-weight: 400;
          font-size: 52px;
          line-height: 56px;
          letter-spacing: -1.04px;
          text-align: center;
          margin: 0 0 16px 0;
        }
        .va-mob {
          display: none;
        }
        .va-row {
          display: flex;
          gap: 16px;
          align-items: center;
        }
        .va-row--top {
          margin-bottom: 16px;
        }
        .va-card {
          position: relative;
          border-radius: 8px;
          overflow: hidden;
          box-sizing: border-box;
        }
        .va-card--top {
          flex: 1 0 0;
          height: 438px;
          padding: 20px;
        }
        .va-card--bottom {
          height: 464px;
        }
        .va-card--flex {
          flex: 1 0 0;
          padding: 20px;
        }
        .va-card--fixed {
          flex: 0 0 366px;
          width: 366px;
          padding: 20px;
        }
        .va-card__bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          border-radius: 8px;
        }
        .va-card__bg-img {
          position: absolute;
          top: 0;
          height: 100%;
          max-width: none;
          object-fit: cover;
        }
        .va-card__overlay {
          position: absolute;
          inset: 0;
          background: rgba(65, 65, 65, 0.2);
          border-radius: 8px;
        }
        .va-card__text {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .va-card__heading {
          margin: 0;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: 28px;
          line-height: 32px;
          letter-spacing: -0.504px;
          color: #FFF;
        }
        .va-card__sub {
          margin: 0;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: 20px;
          line-height: 24px;
          letter-spacing: -0.28px;
          color: #a4a4b2;
          max-width: 310px;
        }
        .va-card__sub::first-letter,
        :global(.va-card__sub-mob::first-letter) {
          text-transform: uppercase;
        }

        @media (max-width: 1024px) {
          .va-section {
            padding: 60px 0 40px;
          }
          .va-container {
            padding: 0 20px;
            box-sizing: border-box;
          }
          .va-title {
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
            margin: 0 0 32px;
            max-width: none;
            width: 100%;
            text-align: left;
          }
          .va-glow {
            left: 50%;
            top: 0;
            transform: translateX(-50%);
            width: 420px;
            height: 280px;
          }
          .va-desktop {
            display: none;
          }
          .va-mob {
            display: block;
          }
        }
      `}</style>

      <style jsx global>{`
        .va-mob-track {
          scrollbar-width: none;
        }
        .va-mob-track::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  )
}

type CorePlatformCard = {
  heading: string
  sub: string
  src: string
  imgWidth: string
  imgLeft: string
}

const CORE_PLATFORM_ACHIEVEMENTS: CorePlatformCard[] = [
  { heading: 'Innovative', sub: 'algorithmic trading solutions', src: '/partners/finam-x/card1-dominoes.png', imgWidth: '100.09%', imgLeft: '0' },
  { heading: 'Advanced', sub: 'trading systems and platforms', src: '/partners/finam-x/card2-monitor.png', imgWidth: '100%', imgLeft: '0.01%' },
  { heading: 'Deep', sub: 'fintech expertise', src: '/partners/finam-x/card3-microscope.png', imgWidth: '102.92%', imgLeft: '-1.51%' },
  { heading: 'Support', sub: 'for professional traders', src: '/partners/finam-x/card4-bell.png', imgWidth: '110.89%', imgLeft: '-10.92%' },
]

function CorePlatformAchievementsSection() {
  const sliderRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const SLIDE_W = 310
  const SLIDE_GAP = 16

  const handleSliderScroll = useCallback(() => {
    const el = sliderRef.current
    if (!el) return
    const idx = Math.round(el.scrollLeft / (SLIDE_W + SLIDE_GAP))
    setActiveIndex(Math.min(Math.max(idx, 0), CORE_PLATFORM_ACHIEVEMENTS.length - 1))
  }, [])

  const scrollTo = (i: number) => {
    sliderRef.current?.scrollTo({ left: i * (SLIDE_W + SLIDE_GAP), behavior: 'smooth' })
    setActiveIndex(i)
  }

  return (
    <section className="fxa-section">
      <div className="fxa-glow" aria-hidden />

      <div className="fxa-container">
        <h2 className={`${interTight.className} fxa-title`}>Achievements</h2>

        {/* Desktop grid */}
        <div className="fxa-desktop">
          <div className="fxa-row">
            {CORE_PLATFORM_ACHIEVEMENTS.slice(0, 2).map((c) => (
              <div key={c.heading} className="fxa-card">
                <div className="fxa-card__bg" aria-hidden>
                  <img src={c.src} alt="" className="fxa-card__bg-img" style={{ width: c.imgWidth, left: c.imgLeft }} />
                  <div className="fxa-card__overlay" />
                </div>
                <div className="fxa-card__text">
                  <h3 className="fxa-card__heading">{c.heading}</h3>
                  <p className="fxa-card__sub">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="fxa-row">
            {CORE_PLATFORM_ACHIEVEMENTS.slice(2).map((c) => (
              <div key={c.heading} className="fxa-card">
                <div className="fxa-card__bg" aria-hidden>
                  <img src={c.src} alt="" className="fxa-card__bg-img" style={{ width: c.imgWidth, left: c.imgLeft }} />
                  <div className="fxa-card__overlay" />
                </div>
                <div className="fxa-card__text">
                  <h3 className="fxa-card__heading">{c.heading}</h3>
                  <p className="fxa-card__sub">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile slider */}
        <div className="fxa-mob">
          <div
            ref={sliderRef}
            className="fxa-mob-track"
            onScroll={handleSliderScroll}
            style={{
              display: 'flex',
              gap: `${SLIDE_GAP}px`,
              overflowX: 'auto',
              scrollSnapType: 'x mandatory',
              WebkitOverflowScrolling: 'touch',
              paddingLeft: `calc(50% - ${SLIDE_W / 2}px)`,
              paddingRight: `calc(50% - ${SLIDE_W / 2}px)`,
            }}
          >
            {CORE_PLATFORM_ACHIEVEMENTS.map((card) => (
              <div
                key={card.heading}
                style={{
                  flex: `0 0 ${SLIDE_W}px`,
                  width: `${SLIDE_W}px`,
                  height: '360px',
                  position: 'relative',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  padding: '30px',
                  boxSizing: 'border-box',
                  scrollSnapAlign: 'center',
                  scrollSnapStop: 'always',
                }}
              >
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', borderRadius: '8px' }}>
                  <img
                    src={card.src}
                    alt=""
                    style={{ position: 'absolute', top: 0, left: card.imgLeft, width: card.imgWidth, height: '100%', maxWidth: 'none', objectFit: 'cover' }}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(65,65,65,0.2)', borderRadius: '8px' }} />
                </div>
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '18px', lineHeight: '22px', letterSpacing: '-0.24px', color: '#fff' }}>
                    {card.heading}
                  </h3>
                  <p
                    className="fxa-card__sub-mob"
                    style={{ margin: 0, fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: '14px', lineHeight: '20px', letterSpacing: '-0.084px', color: '#a4a4b2' }}
                  >
                    {card.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '20px' }}>
            {CORE_PLATFORM_ACHIEVEMENTS.map((card, i) => (
              <button
                key={card.heading}
                type="button"
                onClick={() => scrollTo(i)}
                style={{
                  width: activeIndex === i ? '24px' : '6px',
                  height: '6px',
                  padding: 0,
                  border: 'none',
                  borderRadius: '999px',
                  background: activeIndex === i
                    ? 'linear-gradient(90deg, #feda3b 0%, #ef5541 55%, #801fdb 100%)'
                    : 'rgba(255,255,255,0.24)',
                  cursor: 'pointer',
                  transition: 'width 0.2s ease, background 0.2s ease',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <style jsx global>{`
        .fxa-section {
          position: relative;
          background-color: #000;
          padding: 80px 40px 100px;
          overflow: hidden;
        }
        .fxa-glow {
          position: absolute;
          left: -98px;
          top: -6px;
          width: 582px;
          height: 374px;
          border-radius: 50%;
          background: radial-gradient(
            ellipse 90% 76% at 45% 45%,
            rgba(128, 31, 219, 0.35) 0%,
            rgba(128, 31, 219, 0.18) 38%,
            rgba(128, 31, 219, 0) 78%
          );
          filter: blur(82px);
          pointer-events: none;
        }
        .fxa-container {
          position: relative;
          z-index: 1;
          max-width: 1130px;
          margin: 0 auto;
        }
        .fxa-title {
          color: #fff;
          font-family: 'Inter Tight', sans-serif;
          font-weight: 400;
          font-size: 52px;
          line-height: 56px;
          letter-spacing: -1.04px;
          text-align: center;
          margin: 0 0 16px;
        }
        .fxa-mob {
          display: none;
        }
        .fxa-row {
          display: flex;
          gap: 16px;
          align-items: center;
        }
        .fxa-row + .fxa-row {
          margin-top: 16px;
        }
        .fxa-card {
          position: relative;
          flex: 1 0 0;
          height: 438px;
          padding: 20px;
          border-radius: 8px;
          overflow: hidden;
          box-sizing: border-box;
        }
        .fxa-card__bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          border-radius: 8px;
        }
        .fxa-card__bg-img {
          position: absolute;
          top: 0;
          height: 100%;
          max-width: none;
          object-fit: cover;
        }
        .fxa-card__overlay {
          position: absolute;
          inset: 0;
          background: rgba(65, 65, 65, 0.2);
          border-radius: 8px;
        }
        .fxa-card__text {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .fxa-card__heading {
          margin: 0;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: 28px;
          line-height: 32px;
          letter-spacing: -0.504px;
          color: #fff;
        }
        .fxa-card__sub {
          margin: 0;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: 20px;
          line-height: 24px;
          letter-spacing: -0.28px;
          color: #a4a4b2;
        }
        .fxa-card__sub::first-letter,
        .fxa-card__sub-mob::first-letter {
          text-transform: uppercase;
        }

        .fxa-mob-track {
          scrollbar-width: none;
        }
        .fxa-mob-track::-webkit-scrollbar {
          display: none;
        }

        @media (max-width: 1024px) {
          .fxa-section {
            padding: 60px 0 40px;
          }
          .fxa-container {
            padding: 0 20px;
            box-sizing: border-box;
          }
          .fxa-glow {
            left: 50%;
            top: 0;
            transform: translateX(-50%);
            width: 420px;
            height: 280px;
          }
          .fxa-title {
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
            margin: 0 0 32px;
            max-width: none;
            width: 100%;
            text-align: left;
          }
          .fxa-desktop {
            display: none;
          }
          .fxa-mob {
            display: block;
          }
        }
      `}</style>
    </section>
  )
}

const INFO_CONTENT: Record<string, {
  description: ReactNode
  about: ReactNode
  activities: { title: string; text: ReactNode }[]
  extraSection?: { title: string; text: string }
}> = {
  finam: {
    description: (
      <>
        Acme Capital is a leading{' '}
        <span className="fi-desc-nowrap-mobile">
          broker with more
          <br className="fi-desc-break-desktop" />
          than 25 years of history.
        </span>{' '}
        The company offers a full range of services
        <br className="fi-desc-break-desktop" />
        across financial markets.
      </>
    ),
    about: (
      <>
        Acme Capital is one of the largest brokers in its region and serves retail and institutional investors. The company actively develops algorithmic trading technology
        <br className="fi-desc-break-desktop" />
        and modern trading platforms.
      </>
    ),
    activities: [
      {
        title: 'Brokerage services:',
        text: (
          <>
            Trading on equity, FX,
            <br className="fi-desc-break-desktop" />
            and derivatives markets
          </>
        ),
      },
      { title: 'Investment services:', text: 'Asset management and discretionary portfolio management' },
      {
        title: 'Education:',
        text: (
          <>
            Courses and programs on trading
            <br className="fi-desc-break-mobile fi-desc-break-desktop" />
            and investing
          </>
        ),
      },
    ],
    extraSection: {
      title: 'Technology and innovation',
      text: 'Acme Capital invests in algorithmic trading, provides developer APIs, and supports innovative fintech projects.',
    },
  },
  'nordic-markets': {
    description: (
      <>
        Nordic Markets is a professional service
        <br className="fi-desc-break-mobile fi-desc-break-desktop" />
        for implementing arbitrage strategies
        <br className="fi-desc-break-mobile" />
        and market making. More than 20 years of experience working with traders, brokers,
        <br className="fi-desc-break-mobile" />
        and investment firms.
      </>
    ),
    about: (
      <>
        Nordic Markets is a leading provider
        <br className="fi-desc-break-desktop" />
        of algorithmic trading
        <br className="fi-desc-break-desktop" />
        and arbitrage solutions. For more than
        <br className="fi-desc-break-desktop" />
        20 years, Nordic Markets has helped traders, brokers,
        <br className="fi-desc-break-mobile" />
        and investment firms capture
        <br className="fi-desc-break-desktop" />
        arbitrage opportunities. The company provides a professional service
        <br className="fi-desc-break-mobile" />
        for arbitrage strategies and market making.
      </>
    ),
    activities: [
      {
        title: 'Arbitrage strategies:',
        text: (
          <>
            deploying arbitrage bots
            <br className="fi-desc-break-desktop" />
            in exchange colocation zones
          </>
        ),
      },
      { title: 'Market making:', text: 'market-making services' },
      { title: 'Crypto API:', text: 'solutions for cryptocurrency trading' },
      {
        title: 'Education:',
        text: (
          <>
            Educational programs
            <br className="fi-desc-break-desktop" />
            on algorithmic trading
          </>
        ),
      },
    ],
  },
  'finam-x': {
    description: (
      <>
        An innovation unit of Acme Capital focused
        <br className="fi-desc-break-desktop" />
        {' '}on advanced trading technology, algorithmic strategies, and solutions
        <br className="fi-desc-break-desktop" />
        {' '}for professional traders.
      </>
    ),
    about: (
      <>
        Acme Exchange is Acme Capital&apos;s innovation unit specializing
        <br className="fi-desc-break-mobile" />
        in advanced trading technology
        <br className="fi-desc-break-mobile fi-desc-break-desktop" />
        and algorithmic solutions. The team combines capital-markets expertise with modern engineering.
      </>
    ),
    activities: [
      {
        title: 'Algorithmic trading:',
        text: 'designing and deploying trading algorithms',
      },
      {
        title: 'Technology platforms:',
        text: 'advanced trading systems and APIs',
      },
      {
        title: 'Professional tools:',
        text: 'solutions for institutional clients',
      },
      {
        title: 'Research and development:',
        text: 'innovative fintech projects',
      },
    ],
  },
}

const GLOW_SRC: Record<string, string> = {
  finam: '/partners/finam/info-glow.png',
  'finam-x': '/partners/finam-x/info-glow.svg',
  'nordic-markets': '/partners/nordic-markets/info-glow.svg',
}

function InfoBlock({ partner, partnerId }: { partner: ReturnType<typeof getPartnerById> & {}; partnerId: string }) {
  const [expanded, setExpanded] = useState(false)
  const content = INFO_CONTENT[partnerId] ?? INFO_CONTENT.finam
  const glowSrc = GLOW_SRC[partnerId]
  const needsExpand = partnerId === 'nordic-markets'

  return (
    <section className="fi-section">
      {glowSrc && (
        <div className={`fi-glow ${partnerId === 'nordic-markets' ? 'fi-glow--top' : ''}`} aria-hidden>
          <img src={glowSrc} alt="" className="fi-glow__img" />
        </div>
      )}

      <div className="fi-container">
        <div className={`fi-row-wrap ${!expanded && needsExpand ? 'fi-row-wrap--collapsed' : ''}`}>
          <div className="fi-row">
            {/* Column 1: Facts */}
            <div className="fi-col fi-col--facts">
              {partner.industry && (
                <div className="fi-item fi-item--spaced">
                  <h3 className="fi-label">Industry</h3>
                  <p className="fi-value">{partner.industry}</p>
                </div>
              )}
              {partner.founded && (
                <div className="fi-item fi-item--spaced">
                  <h3 className="fi-label">Founded</h3>
                  <p className="fi-value">{partner.founded}</p>
                </div>
              )}
              {partner.headquarters && (
                <div className="fi-item fi-item--spaced">
                  <h3 className="fi-label">Headquarters</h3>
                  <p className="fi-value">{partner.headquarters}</p>
                </div>
              )}
              {partner.employees && (
                <div className="fi-item fi-item--spaced">
                  <h3 className="fi-label">Employees</h3>
                  <p className="fi-value">{partner.employees}</p>
                </div>
              )}
            </div>

            {/* Column 2: Description */}
            <div className="fi-col fi-col--desc">
              {content && (
                <>
                  <div className="fi-item">
                    <h3 className="fi-label">Description</h3>
                    <p className="fi-value fi-value--long">{content.description}</p>
                  </div>
                  <div className="fi-item">
                    <h3 className="fi-label">About the company</h3>
                    <p className="fi-value fi-value--long">{content.about}</p>
                  </div>
                </>
              )}
            </div>

            {/* Column 3: Activities */}
            <div className="fi-col fi-col--activities">
              {content && (
                <div className="fi-item">
                  <h3 className="fi-label">Core business areas</h3>
                  {content.activities.map((a, i) => (
                    <div className="fi-activity" key={i}>
                      <span className="fi-activity__title">{a.title}</span>
                      <br />{a.text}
                    </div>
                  ))}
                </div>
              )}
              {content?.extraSection && (
                <div className="fi-item">
                  <h3 className="fi-label">{content.extraSection.title}</h3>
                  <p className="fi-value">{content.extraSection.text}</p>
                </div>
              )}
            </div>
          </div>

          {!expanded && needsExpand && <div className="fi-fade" aria-hidden />}
        </div>

        {needsExpand && (
          <div className="fi-expand-wrap">
            <button
              className="fi-expand-btn"
              onClick={() => setExpanded(v => !v)}
              type="button"
            >
              {expanded ? 'Show less' : 'Show more'}
            </button>
          </div>
        )}
      </div>

      <style jsx>{`
        .fi-section {
          position: relative;
          background: #000;
          padding: 100px 40px 50px;
          overflow: hidden;
        }
        .fi-glow {
          position: absolute;
          inset: -5% 0%;
          pointer-events: none;
        }
        .fi-glow--top {
          inset: 0% 0% auto 0%;
          height: 65%;
        }
        .fi-glow__img {
          width: 100%;
          height: 100%;
          object-fit: fill;
        }
        .fi-container {
          position: relative;
          z-index: 1;
          max-width: 1130px;
          margin: 0 auto;
          padding-bottom: 30px;
        }
        .fi-row-wrap {
          position: relative;
          overflow: hidden;
          transition: max-height 0.4s ease;
        }
        .fi-row-wrap--collapsed {
          max-height: 560px;
        }
        .fi-fade {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 120px;
          background: linear-gradient(to top, #000 0%, #000 20%, rgba(0,0,0,0.92) 50%, rgba(0,0,0,0.6) 80%, rgba(0,0,0,0.3) 100%);
          pointer-events: none;
          z-index: 2;
        }
        .fi-row {
          display: flex;
          gap: 30px;
          align-items: flex-start;
        }
        .fi-col--facts { width: 340px; flex-shrink: 0; display: flex; flex-direction: column; gap: 40px; }
        .fi-col--desc  { width: 360px; flex-shrink: 0; display: flex; flex-direction: column; gap: 12px; }
        .fi-col--activities { width: 370px; flex-shrink: 0; display: flex; flex-direction: column; gap: 12px; }

        .fi-item { display: flex; flex-direction: column; gap: 12px; }

        .fi-label {
          margin: 0;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: 28px;
          line-height: 32px;
          letter-spacing: -0.504px;
          color: #FFF;
        }
        .fi-value {
          margin: 0;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: 20px;
          line-height: 24px;
          letter-spacing: -0.28px;
          color: rgba(255, 255, 255, 0.56);
        }
        .fi-value--long {
          line-height: 28px;
        }
        :global(.fi-desc-break-desktop) {
          display: none;
        }

        :global(.fi-desc-break-mobile) {
          display: inline;
        }

        :global(.fi-desc-nowrap-mobile) {
          white-space: nowrap;
        }

        .fi-activity {
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: 20px;
          line-height: 28px;
          letter-spacing: -0.28px;
          color: rgba(255, 255, 255, 0.56);
          margin: 0;
        }
        .fi-activity + .fi-activity {
          margin-top: 12px;
        }
        .fi-activity__title {
          color: #bdbdbd;
        }

        .fi-expand-wrap {
          display: flex;
          justify-content: center;
          margin-top: 32px;
        }
        .fi-expand-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 16px 32px;
          border: none;
          border-radius: 8px;
          background: #151519;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-weight: 600;
          font-size: 17px;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.1s ease;
        }
        .fi-expand-btn:hover {
          background: #1e1e24;
        }
        .fi-expand-btn:active {
          transform: scale(0.98);
        }

        @media (min-width: 1025px) {
          :global(.fi-desc-break-desktop) {
            display: inline;
          }

          :global(.fi-desc-break-mobile) {
            display: none;
          }

          :global(.fi-desc-nowrap-mobile) {
            white-space: normal;
          }
        }
        @media (max-width: 1024px) {
          .fi-section { padding: 60px 24px 40px; }
          .fi-glow { display: none; }
          .fi-row { flex-direction: column; gap: 40px; }
          .fi-col--facts,
          .fi-col--desc,
          .fi-col--activities { width: 100%; }
          .fi-row-wrap--collapsed { max-height: none; }
          .fi-fade { display: none; }
        }
        @media (max-width: 640px) {
          .fi-section { padding: 40px 20px 30px; }
          .fi-row { gap: 24px; }
          .fi-col--facts,
          .fi-col--desc,
          .fi-col--activities { gap: 24px; }
          .fi-item { gap: 8px; }
          .fi-label { font-size: 22px; line-height: 26px; }
          .fi-value, .fi-activity { font-size: 16px; line-height: 22px; }
        }
      `}</style>
    </section>
  )
}

export default function PartnerDetailPage() {
  const params = useParams()
  const rawId = params?.id
  const partnerId = (Array.isArray(rawId) ? rawId[0] : rawId) ?? ''
  const partner = getPartnerById(partnerId)
  const [dbVacancies, setDbVacancies] = useState<Vacancy[] | null>(null)

  useEffect(() => {
    if (!partnerId) {
      setDbVacancies([])
      return
    }
    let cancelled = false
    void (async () => {
      try {
        const res = await fetch(`/api/partners/${partnerId}/vacancies`)
        if (!res.ok) {
          if (!cancelled) setDbVacancies([])
          return
        }
        const data = (await res.json()) as { vacancies?: Vacancy[] }
        if (!cancelled) setDbVacancies(data.vacancies ?? [])
      } catch {
        if (!cancelled) setDbVacancies([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [partnerId])

  const displayVacancies = dbVacancies ?? []
  const hasVacancies = dbVacancies !== null && displayVacancies.length > 0

  if (!partner) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512' }}>
          <div className="page-container">
            <div 
              className="rounded-xl p-12 text-center"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <h1 
                className={`${interTight.className} text-3xl mb-4`}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                  fontWeight: 400,
                }}
              >
                Partner not found
              </h1>
              <p className="mb-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                Unfortunately, no partner exists with this ID.
              </p>
              <Link href="/partners">
                <span style={{ color: '#A78BFA' }} className="hover:underline">
                  Back to partners list
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      {/* Hero Block */}
      <PartnerDetailHero
        name={partner.name}
        description={partner.description}
        descriptionMobile={
          partnerId === 'finam'
            ? 'One of the largest brokers, offering services\nacross equity, FX, and derivatives markets. Acme Capital provides professional tools for trading\nand investing.'
            : partnerId === 'nordic-markets'
              ? 'Nordic Markets is a professional service\nfor implementing arbitrage strategies\nand market making. More than 20 years of experience working with traders, brokers,\nand investment firms.'
              : partnerId === 'finam-x'
                ? 'An innovation unit of Acme Capital focused on advanced\ntrading technology, algorithmic strategies, and solutions\nfor professional traders.'
                : undefined
        }
        website={partner.website}
        heroImage={
          partnerId === 'finam'
            ? '/hero-blocks/finampartner.webp'
            : partnerId === 'finam-x'
              ? '/hero-blocks/core-platformpartner.webp'
              : partnerId === 'nordic-markets'
                ? '/hero-blocks/nordic-marketspartner.webp'
                : partnerId === 'acme-exchange'
                  ? '/hero-blocks/acme-exchange-hero.webp'
                  : undefined
        }
        heroImageMobile={
          partnerId === 'finam'
            ? '/hero-blocks/BG5.webp'
            : partnerId === 'finam-x'
              ? '/hero-blocks/BG7.webp'
              : partnerId === 'nordic-markets'
                ? '/hero-blocks/BG6.webp'
                : undefined
        }
        heroImagePosition={
          partnerId === 'nordic-markets' || partnerId === 'finam-x'
            ? '72% center'
            : undefined
        }
        partnerSlug={partnerId}
        ctaVariant={partnerId === 'finam-x' ? 'finam-x' : 'default'}
      />

      {partnerId === 'finam-x' && <CorePlatformAchievementsSection />}

      {partnerId === 'finam' && <FinamAchievementsSection />}


      {partnerId === 'nordic-markets' && <VikingAchievementsSection />}


      {/* Info block */}
      <InfoBlock partner={partner} partnerId={partnerId} />


      {/* Vacancies */}
      {hasVacancies && (
        <section
          id="partner-vacancies"
          className={partnerId === 'nordic-markets' ? 'vv-section' : 'pv-section'}
        >
          {partnerId === 'nordic-markets' && (
            <>
              <div className="vv-glow vv-glow--desktop" aria-hidden>
                <img src="/partners/nordic-markets/vacancies-glow.svg.png" alt="" className="vv-glow__img" />
              </div>
              <div className="vv-fades vv-fades--desktop" aria-hidden />
              <div className="vv-glow-mobile" aria-hidden>
                <img src="/partners/nordic-markets/vacancies-glow-mobile.png" alt="" className="vv-glow-mobile__img" />
              </div>
            </>
          )}

          <div className="vv-content flex flex-col items-center gap-[50px] w-full max-w-[1130px] mx-auto px-5">
            {/* Header */}
            <div className="vv-header flex flex-col items-center gap-3 text-center">
              <h2
                className={`${interTight.className} vv-title`}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                  fontWeight: 400,
                  margin: 0,
                }}
              >
                Open positions
              </h2>
              <p
                className="vv-subtitle"
                style={{
                  color: 'rgba(255, 255, 255, 0.72)',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 400,
                  fontSize: '17px',
                  lineHeight: '24px',
                  letterSpacing: '-0.17px',
                  margin: 0,
                  maxWidth: '600px',
                }}
              >
                {partner.name} is hiring specialists to join the team
              </p>
            </div>

            {/* Cards Grid */}
            <PartnerVacancies
              vacancies={displayVacancies}
              partnerName={partner.name}
              partnerId={partner.id}
              showCard={false}
              centered={displayVacancies.length === 1}
            />
          </div>

          <style jsx>{`
            .vv-section,
            .pv-section {
              position: relative;
              width: 100%;
              padding: 100px 40px;
              background: #000;
              overflow: hidden;
            }
            .vv-title {
              font-size: clamp(32px, 4vw, 52px);
              line-height: 56px;
              letter-spacing: -1.04px;
            }
            .vv-glow {
              position: absolute;
              top: -38%;
              left: -46%;
              width: 200%;
              min-width: 2000px;
              height: 125%;
              min-height: 920px;
              pointer-events: none;
            }
            .vv-glow__img {
              width: 100%;
              height: 100%;
              object-fit: cover;
              object-position: 12% 8%;
              display: block;
            }
            .vv-fades {
              position: absolute;
              inset: 0;
              pointer-events: none;
              background:
                linear-gradient(
                  to top,
                  #000 0%,
                  #000 12%,
                  rgba(0, 0, 0, 0.94) 26%,
                  rgba(0, 0, 0, 0.5) 46%,
                  transparent 70%
                ),
                linear-gradient(
                  to left,
                  #000 0%,
                  #000 6%,
                  rgba(0, 0, 0, 0.88) 18%,
                  rgba(0, 0, 0, 0.35) 38%,
                  transparent 58%
                );
            }
            .vv-glow-mobile {
              display: none;
            }
            .vv-content {
              position: relative;
              z-index: 1;
            }
            @media (max-width: 768px) {
              .vv-section,
              .pv-section {
                padding: 60px 20px;
              }
              .vv-title {
                font-size: 30px;
                line-height: 1.1;
                letter-spacing: -0.6px;
                text-align: left;
                width: 100%;
              }
              .vv-subtitle {
                display: none;
              }
              .vv-glow--desktop {
                display: none;
              }
              .vv-fades--desktop {
                display: none;
              }
              .vv-glow-mobile {
                display: block;
                position: absolute;
                top: -530px;
                left: -640px;
                width: 2253px;
                height: 2239px;
                pointer-events: none;
                transform: rotate(-117deg);
              }
              .vv-glow-mobile__img {
                width: 100%;
                height: 100%;
                object-fit: fill;
              }
            }
          `}</style>

          <style jsx global>{`
            @media (max-width: 768px) {
              .vv-section .vv-content {
                gap: 12px;
                padding: 0;
              }
              .vv-section .vv-header {
                gap: 0;
              }
              .vv-section .pv-requirements {
                display: none !important;
              }
            }
          `}</style>
        </section>
      )}

    </div>
  )
}
