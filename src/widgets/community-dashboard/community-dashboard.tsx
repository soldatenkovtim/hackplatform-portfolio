'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { BugBountyCard } from '@/entities/bug-bounty'
import type { BugBountyCatalogCard } from '@/shared/lib/bug-bounty/catalog'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

type CatalogCard = BugBountyCatalogCard & { timingLabel: string }

export function CommunityDashboard() {
  const [cards, setCards] = useState<CatalogCard[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [activeSlide, setActiveSlide] = useState(0)
  const sliderRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/bug-bounty/catalog')
        if (!res.ok) throw new Error('catalog fetch failed')
        const data = (await res.json()) as { cards: CatalogCard[] }
        if (!cancelled) setCards(data.cards)
      } catch {
        if (!cancelled) setLoadError(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const handleScroll = useCallback(() => {
    if (!sliderRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current
    const totalCards = cards?.length ?? 0
    if (totalCards <= 1) return
    const maxScroll = scrollWidth - clientWidth
    const index = maxScroll > 0 ? Math.round((scrollLeft / maxScroll) * (totalCards - 1)) : 0
    setActiveSlide(index)
  }, [cards])

  const activeCards = cards ?? []

  const renderEmpty = (prefix: string) => (
    <div className={`${prefix}-empty`}>
      <p className={`${prefix}-empty-text`}>
        {cards === null && !loadError
          ? 'Загрузка программ…'
          : loadError
            ? 'Не удалось загрузить программы'
            : 'Активных программ пока нет'}
      </p>
    </div>
  )

  const showEmpty = cards === null || loadError || activeCards.length === 0

  return (
    <>
      {/* ===== MOBILE (<768px) ===== */}
      <section id="active-hunt-mobile" className="mob-dashboard">
        <div className="mob-dashboard-gradient" aria-hidden />

        <div className="mob-dashboard-content">
          <h2 className={`mob-dashboard-title ${interTight.className}`}>
            Активная охота за багами
          </h2>

          {showEmpty ? (
            renderEmpty('mob-dashboard')
          ) : (
            <>
              <div
                className="mob-dashboard-slider"
                ref={sliderRef}
                onScroll={handleScroll}
              >
                {activeCards.map((card) => (
                  <div key={card.id} className="mob-dashboard-slide">
                    <BugBountyCard card={card} />
                  </div>
                ))}
              </div>
              {activeCards.length > 1 && (
                <div className="mob-dashboard-dots" aria-label="Слайдер навигация">
                  {activeCards.map((_, i) => (
                    <span
                      key={i}
                      className={`mob-dashboard-dot${i === activeSlide ? ' mob-dashboard-dot--active' : ''}`}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <style jsx>{`
          .mob-dashboard {
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: center;
            width: 100%;
            padding: 50px 0;
            overflow: hidden;
            background-color: #000;
          }

          @media (min-width: 768px) {
            .mob-dashboard {
              display: none;
            }
          }

          .mob-dashboard-gradient {
            position: absolute;
            width: 846px;
            height: 895px;
            left: -211px;
            top: 0px;
            border-radius: 16777188px;
            opacity: 0.47;
            filter: blur(100px);
            background: linear-gradient(
              -46.7deg,
              rgb(250, 241, 230) 0.45%,
              rgb(249, 222, 192) 15.8%,
              rgb(237, 159, 166) 32.05%,
              rgb(153, 75, 105) 48.3%,
              rgba(51, 22, 86, 0) 64.54%
            );
            pointer-events: none;
            z-index: 0;
          }

          .mob-dashboard-content {
            position: relative;
            z-index: 1;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 24px;
            width: 100%;
            padding: 0 20px;
            box-sizing: border-box;
          }

          .mob-dashboard-title {
            margin: 0;
            color: #fff;
            font-family: 'Inter Tight', sans-serif;
            font-size: 40px;
            font-weight: 400;
            line-height: 1.1;
            letter-spacing: -0.8px;
            width: 100%;
            max-width: 336px;
            text-align: center;
          }

          .mob-dashboard-slider {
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

          .mob-dashboard-slider::-webkit-scrollbar {
            display: none;
          }

          .mob-dashboard-slide {
            flex-shrink: 0;
            width: 85vw;
            max-width: 340px;
            scroll-snap-align: start;
          }

          .mob-dashboard-dots {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            width: 100%;
            padding-top: 16px;
          }

          .mob-dashboard-dot {
            width: 6px;
            height: 6px;
            border-radius: 3px;
            background: rgba(255, 255, 255, 0.3);
            transition: all 0.3s ease;
          }

          .mob-dashboard-dot--active {
            width: 16px;
            background: linear-gradient(
              90deg,
              #fdb938 0%,
              #ef5541 100%
            );
          }

          .mob-dashboard-empty {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            min-height: 300px;
            background: #151519;
            border-radius: 12px;
          }

          .mob-dashboard-empty-text {
            margin: 0;
            color: rgba(255, 255, 255, 0.4);
            font-family: 'Inter', sans-serif;
            font-size: 16px;
            line-height: 24px;
            text-align: center;
            padding: 24px;
          }
        `}</style>
      </section>

      {/* ===== DESKTOP (>=768px) ===== */}
      <section id="active-hunt-desktop" className="desk-dashboard">
        <div className="desk-gradient-ellipse" aria-hidden />

        <div className="desk-content-area">
          <div className="desk-cards-container">
            <h2 className={`desk-cards-title ${interTight.className}`}>
              Активная охота за багами
            </h2>

            {showEmpty ? (
              renderEmpty('desk-dashboard')
            ) : (
              <div className="desk-cards-row">
                {activeCards.map((card) => (
                  <BugBountyCard key={card.id} card={card} />
                ))}
              </div>
            )}
          </div>
        </div>

        <style jsx>{`
          .desk-dashboard {
            position: relative;
            display: none;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding-top: 40px;
            width: 100%;
            overflow: hidden;
            background-color: #0b0b0b;
          }

          @media (min-width: 768px) {
            .desk-dashboard {
              display: flex;
            }
          }

          .desk-gradient-ellipse {
            position: absolute;
            width: 3880px;
            height: 237px;
            left: -1800px;
            top: 120px;
            background: radial-gradient(
              50% 50% at 50% 50%,
              #fff7eb 0%,
              #feda3b 20%,
              #ef5541 40%,
              #801fdb 70%,
              rgba(51, 22, 86, 0) 100%
            );
            transform: rotate(10deg);
            filter: blur(80px);
            opacity: 0.6;
            pointer-events: none;
            z-index: 0;
          }

          .desk-content-area {
            position: relative;
            z-index: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            padding: 40px 40px 100px;
          }

          .desk-cards-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 40px;
            width: 100%;
          }

          .desk-cards-title {
            margin: 0;
            color: #fff;
            font-family: 'Inter Tight', sans-serif;
            font-size: 52px;
            font-style: normal;
            font-weight: 400;
            line-height: 56px;
            letter-spacing: -1.04px;
            text-align: center;
          }

          .desk-cards-row {
            display: flex;
            flex-direction: row;
            flex-wrap: wrap;
            justify-content: center;
            gap: 32px;
            max-width: 834px;
            width: 100%;
          }

          .desk-dashboard-empty {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            max-width: 1130px;
            min-height: 400px;
            background: #151519;
            border-radius: 12px;
          }

          .desk-dashboard-empty-text {
            margin: 0;
            color: rgba(255, 255, 255, 0.4);
            font-family: 'Inter', sans-serif;
            font-size: 16px;
            line-height: 24px;
            text-align: center;
            padding: 24px;
          }
        `}</style>
      </section>
    </>
  )
}
