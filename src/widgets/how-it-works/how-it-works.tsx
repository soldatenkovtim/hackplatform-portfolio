'use client'

import Image from 'next/image'
import useEmblaCarousel from 'embla-carousel-react'
import { useCallback, useEffect, useState } from 'react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const cards = [
  {
    title: 'Join competitions',
    titleMobile: (
      <>
        Join
        <br />
        competitions
      </>
    ),
    titleDesktop: (
      <>
        Join
        <br />
        competitions
      </>
    ),
    description: 'Financial companies publish real-world challenges.',
    icon: '/how-it-works/icon-chess.png',
  },
  {
    title: 'Submit solutions',
    description: 'Build trading strategies and analytical tools.',
    descriptionDesktop: (
      <>
        Build trading strategies
        <br />
        and analytical tools.
      </>
    ),
    descriptionMobile: (
      <>
        Build trading
        <br />
        strategies
        <br />
        and analytical
        <br />
        tools.
      </>
    ),
    icon: '/how-it-works/icon-bulb.png',
  },
  {
    title: 'Earn rewards',
    description: 'Cash prizes and career opportunities.',
    descriptionMobile: (
      <>
        Cash prizes
        <br />
        and career opportunities.
      </>
    ),
    icon: '/how-it-works/icon-star.png',
  },
]

export function HowItWorks() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'start',
    containScroll: false,
  })

  useEffect(() => {
    if (!emblaApi) return

    const onSelect = () => {
      setActiveIndex(emblaApi.selectedScrollSnap())
    }

    emblaApi.on('select', onSelect)
    emblaApi.on('reInit', onSelect)
    onSelect()

    return () => {
      emblaApi.off('select', onSelect)
      emblaApi.off('reInit', onSelect)
    }
  }, [emblaApi])

  const scrollToIndex = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index)
    },
    [emblaApi],
  )

  return (
    <section className="how-it-works">
      <div className="how-it-works__bg" />

      <div className="how-it-works__inner">
        <h2 className={`how-it-works__title ${interTight.className}`}>
          How it works
        </h2>

        <div className="how-it-works__slider">
          <div className="how-it-works__slider-mobile">
            <div className="how-it-works__scroll how-it-works__scroll--mobile" ref={emblaRef}>
              <div className="how-it-works__cards how-it-works__cards--mobile">
                {cards.map((card, i) => (
                  <div key={i} className="how-it-works__slide">
                    <div className="how-it-works__card">
                      <div className="how-it-works__card-text">
                        <h3 className="how-it-works__card-title">
                          {card.titleMobile ?? card.title}
                        </h3>
                        <p className="how-it-works__card-desc">
                          {card.descriptionMobile ?? card.description}
                        </p>
                      </div>
                      <div className="how-it-works__card-icon">
                        <Image
                          src={card.icon}
                          alt={card.title}
                          width={100}
                          height={100}
                          style={{ objectFit: 'contain' }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="how-it-works__dots" role="tablist" aria-label="Steps">
              {cards.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={activeIndex === i}
                  aria-label={`Step ${i + 1}`}
                  className={`how-it-works__dot ${activeIndex === i ? 'how-it-works__dot--active' : ''}`}
                  onClick={() => scrollToIndex(i)}
                />
              ))}
            </div>
          </div>

          <div className="how-it-works__scroll how-it-works__scroll--desktop">
            <div className="how-it-works__cards how-it-works__cards--desktop">
              {cards.map((card, i) => (
                <div key={i} className="how-it-works__card">
                  <div className="how-it-works__card-text">
                    <h3 className="how-it-works__card-title">
                      {card.titleDesktop ?? card.title}
                    </h3>
                    <p className="how-it-works__card-desc">
                      {card.descriptionDesktop ?? card.description}
                    </p>
                  </div>
                  <div className="how-it-works__card-icon">
                    <Image
                      src={card.icon}
                      alt={card.title}
                      width={100}
                      height={100}
                      style={{ objectFit: 'contain' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .how-it-works {
          position: relative;
          width: 100%;
          background: #000;
          padding: 60px 0;
          overflow: hidden;
        }

        .how-it-works__bg {
          position: absolute;
          top: -6px;
          left: 50%;
          transform: translateX(-50%);
          width: min(582px, 140%);
          height: 374px;
          max-width: 100%;
          background: radial-gradient(
            50% 50% at 50% 50%,
            rgba(100, 40, 180, 0.45) 0%,
            rgba(80, 30, 160, 0.25) 30%,
            rgba(60, 20, 120, 0.12) 50%,
            transparent 70%
          );
          pointer-events: none;
        }

        .how-it-works__inner {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 32px;
          width: 100%;
          margin: 0;
          padding: 0;
        }

        .how-it-works__title {
          color: #fff;
          font-size: 30px;
          font-weight: 400;
          line-height: 110%;
          letter-spacing: -0.6px;
          text-align: center;
          margin: 0;
          width: 100%;
          padding: 0 20px;
          box-sizing: border-box;
        }

        .how-it-works__slider {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          width: 100%;
        }

        .how-it-works__slider-mobile {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          width: 100%;
        }

        .how-it-works__scroll--mobile {
          width: 100%;
          max-width: 100%;
          margin-left: 0;
          padding-left: 20px;
          overflow: hidden;
          box-sizing: border-box;
        }

        .how-it-works__cards--mobile {
          display: flex;
          flex-direction: row;
          touch-action: pan-y pinch-zoom;
        }

        .how-it-works__slide {
          flex: 0 0 278px;
          min-width: 0;
          margin-right: 16px;
        }

        .how-it-works__scroll--desktop,
        .how-it-works__cards--desktop {
          display: none;
        }

        .how-it-works__card {
          flex-shrink: 0;
          width: 278px;
          height: 306px;
          background: #151519;
          border-radius: 8px;
          padding: 30px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          box-sizing: border-box;
        }

        .how-it-works__card-text {
          display: flex;
          flex-direction: column;
          gap: 14px;
          /* Резервируем высоту под самый длинный текст (2 строки заголовка + 4 строки
             описания), чтобы иконки во всех карточках были на одном уровне — по самой
             нижней (карточка «Получайте вознаграждения»). */
          min-height: 158px;
        }

        .how-it-works__card-title {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
          margin: 0;
          text-align: left;
        }

        .how-it-works__card-desc {
          color: #a4a4b2;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
          margin: 0;
          text-align: left;
        }

        .how-it-works__card-icon {
          width: 100px;
          height: 100px;
          flex-shrink: 0;
          overflow: hidden;
          margin-top: auto;
        }

        .how-it-works__dots {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .how-it-works__dot {
          width: 6px;
          height: 6px;
          padding: 0;
          border: none;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.24);
          cursor: pointer;
          transition:
            width 0.2s ease,
            background 0.2s ease,
            border-radius 0.2s ease;
        }

        .how-it-works__dot--active {
          width: 16px;
          border-radius: 3px;
          background: #f9a605;
        }

        @media (min-width: 640px) {
          .how-it-works {
            padding: 100px 0;
          }

          .how-it-works__inner {
            max-width: 1130px;
            margin: 0 auto;
            padding: 0 16px;
            gap: 40px;
          }

          .how-it-works__title {
            font-size: 44px;
            line-height: 48px;
            letter-spacing: -0.88px;
            padding: 0;
            text-align: left;
          }

          .how-it-works__card-title,
          .how-it-works__card-desc {
            text-align: left;
          }

          .how-it-works__slider-mobile {
            display: none;
          }

          .how-it-works__scroll--desktop {
            display: block;
            width: 100%;
            margin: 0;
            padding: 0;
            overflow: visible;
          }

          .how-it-works__cards--desktop {
            display: flex;
            flex-direction: row;
            gap: 16px;
            width: 100%;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }

          .how-it-works__cards--desktop::-webkit-scrollbar {
            display: none;
          }

          .how-it-works__card {
            flex: 1 1 0;
            min-width: 0;
            width: auto;
            height: 280px;
            justify-content: space-between;
            gap: 0;
          }

          .how-it-works__card-text {
            min-height: 0;
          }

          .how-it-works__card-desc {
            font-size: 15px;
            font-weight: 400;
            line-height: 22px;
            letter-spacing: -0.15px;
          }

          .how-it-works__card-icon {
            margin-top: 0;
          }
        }

        @media (min-width: 1024px) {
          .how-it-works {
            padding: 100px 0;
          }

          .how-it-works__bg {
            top: -300px;
            left: 50%;
            transform: translateX(-50%);
            width: 1800px;
            height: 1200px;
          }

          .how-it-works__title {
            font-size: 52px;
            line-height: 56px;
            letter-spacing: -1.04px;
          }

          .how-it-works__card {
            min-height: 280px;
            height: auto;
          }

          .how-it-works__card-title {
            font-size: 24px;
            line-height: 28px;
            letter-spacing: -0.384px;
          }

          .how-it-works__card-desc {
            font-size: 17px;
            line-height: 24px;
            letter-spacing: -0.17px;
          }
        }
      `}</style>
    </section>
  )
}
