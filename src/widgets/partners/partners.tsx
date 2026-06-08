'use client'

import { Inter_Tight } from '@/shared/lib/app-fonts'
import Link from 'next/link'
import { PartnershipScrollButton } from '@/shared/ui/partnership-scroll-button'
import { partnerSolidCtaStyle } from '@/widgets/partners/partner-solid-cta-style'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

/** Figma desktop: 3×366×130, gap 16 → 1130px */
const FIGMA_CARD_WIDTH = 366
const FIGMA_CARD_HEIGHT = 130
const FIGMA_ROW_GAP = 16

const logos = [
  {
    id: 'finam',
    src: '/partners/hackplatform.svg',
    srcMobile: '/partners/logos-mobile/finam.svg',
    name: 'HackPlatform',
  },
  {
    id: 'nordic-markets',
    src: '/partners/nordic-marketsacel.svg',
    srcMobile: '/partners/logos-mobile/nordic-markets.svg',
    name: 'Viking',
  },
  {
    id: 'finam-x',
    src: '/partners/core-platformacel.svg',
    srcMobile: '/partners/logos-mobile/finam-x.svg',
    name: 'HackPlatform X',
  },
] as const

export function Partners({
  showButton = true,
  scrollCooperationCta = false,
}: {
  showButton?: boolean
  /** На /partners — прокрутка к форме «Сотрудничество» вместо отдельной страницы */
  scrollCooperationCta?: boolean
}) {
  return (
    <section className="partners">
      <div className="partners__glow partners__glow--desktop" aria-hidden />
      <img
        src="/partners/glow-mobile.svg"
        alt=""
        className="partners__glow partners__glow--mobile"
        width={750}
        height={525}
        aria-hidden
      />

      <div className="partners__inner">
        <div className="partners__header">
          <h2 className={`partners__title ${interTight.className}`}>
            <span className="partners__title-copy partners__title-copy--mobile">
              HackPlatform has sponsors and partners
            </span>
            <span className="partners__title-copy partners__title-copy--desktop">
              HackPlatform has sponsors and partners
            </span>
          </h2>
          <p className="partners__subtitle">Clients and sponsors of new competitions</p>
        </div>

        <div className="partners__logo-row">
          {logos.map((logo) => (
            <Link key={logo.id} href={`/partners/${logo.id}`} className="partners__logo-card">
              <img
                src={logo.src}
                alt=""
                className="partners__logo-img partners__logo-img--desktop"
                width={FIGMA_CARD_WIDTH}
                height={FIGMA_CARD_HEIGHT}
              />
              <img
                src={logo.srcMobile}
                alt={logo.name}
                className="partners__logo-img partners__logo-img--mobile"
                width={160}
                height={72}
                decoding="async"
              />
            </Link>
          ))}
        </div>

        {showButton &&
          (scrollCooperationCta ? (
            <PartnershipScrollButton className="partners__cta" style={partnerSolidCtaStyle}>
              Become a partner
            </PartnershipScrollButton>
          ) : (
            <Link href="/partners#sotrudnichestvo" className="partners__cta" style={partnerSolidCtaStyle}>
              Become a partner
            </Link>
          ))}
      </div>

      <style jsx global>{`
        .partners {
          position: relative;
          width: 100%;
          background: #000;
          padding: 100px 0;
          overflow: hidden;
          box-sizing: border-box;
        }

        .partners__glow {
          position: absolute;
          pointer-events: none;
        }

        .partners__glow--mobile {
          display: none;
        }

        .partners__glow--desktop {
          width: 800px;
          height: 400px;
          left: 50%;
          top: 76px;
          transform: translateX(-50%);
          border-radius: 9999px;
          background: rgba(211, 80, 255, 0.1);
          filter: blur(100px);
        }

        .partners__inner {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          max-width: 1130px;
          margin: 0 auto;
          padding: 0 40px;
          box-sizing: border-box;
        }

        .partners__header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          text-align: center;
          width: 100%;
          margin-bottom: 40px;
          position: relative;
        }

        .partners__cta {
          margin: 0;
        }

        .partners__title {
          color: #fff;
          font-size: 52px;
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -1.04px;
          margin: 0;
        }

        .partners__title-copy--mobile {
          display: none;
        }

        .partners__subtitle {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          margin: 0;
          max-width: 650px;
        }

        .partners__logo-row {
          display: flex;
          flex-direction: row;
          align-items: stretch;
          gap: ${FIGMA_ROW_GAP}px;
          width: 100%;
          margin-bottom: 40px;
        }

        .partners__logo-card {
          flex: 1 1 0;
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          height: ${FIGMA_CARD_HEIGHT}px;
          border-radius: 8px;
          overflow: hidden;
          background: #191919;
          border: none;
          box-shadow: none;
          text-decoration: none;
          transition: opacity 0.2s ease;
          box-sizing: border-box;
        }

        .partners__logo-card:hover {
          opacity: 0.88;
        }

        .partners__logo-img--mobile {
          display: none;
        }

        .partners__logo-img--desktop {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: fill;
        }

        @media (max-width: 900px) {
          .partners__title {
            font-size: 36px;
            line-height: 40px;
            letter-spacing: -0.72px;
          }

          .partners__inner {
            padding: 0 20px;
          }
        }

        @media (max-width: 639px) {
          .partners {
            padding: 50px 0 50px;
            overflow: hidden;
          }

          .partners__glow--desktop {
            display: none;
          }

          .partners__title-copy--mobile {
            display: inline;
          }

          .partners__title-copy--desktop {
            display: none;
          }

          .partners__glow--mobile {
            display: block;
            position: absolute;
            width: 140%;
            height: auto;
            left: 50%;
            top: -30px;
            transform: translateX(-50%);
            opacity: 1;
            object-fit: contain;
            mix-blend-mode: screen;
            z-index: 0;
            pointer-events: none;
          }

          .partners__inner {
            max-width: none;
            width: 100%;
            margin: 0;
            padding: 0 20px;
            align-items: stretch;
            gap: 32px;
            box-sizing: border-box;
          }

          .partners__header {
            gap: 14px;
            margin-bottom: 0;
            margin-left: 0;
            width: 100%;
            align-items: center;
            text-align: center;
            box-sizing: border-box;
          }

          .partners__title,
          .partners__subtitle {
            position: relative;
            z-index: 1;
          }

          .partners__title {
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
            text-align: center;
            width: 100%;
          }

          .partners__subtitle {
            max-width: none;
            text-align: center;
          }

          .partners__logo-row {
            flex-direction: column;
            gap: 8px;
            margin-bottom: 0;
            margin-left: 0;
            width: 100%;
            box-sizing: border-box;
          }

          .partners__logo-card {
            flex: 0 0 auto;
            width: 100%;
            height: 130px;
            padding: 10px;
            background: #1a1a1f;
          }

          .partners__logo-img--desktop {
            display: none;
          }

          .partners__logo-img--mobile {
            display: block;
            width: 160px;
            height: 72px;
            max-width: calc(100% - 20px);
            object-fit: contain;
            object-position: center center;
          }

          .partners .partners__cta {
            align-self: stretch;
            display: flex !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: none !important;
            box-sizing: border-box !important;
            height: 42px !important;
            padding: 10px 12px !important;
            border-radius: 8px !important;
            background: linear-gradient(
              -10.26deg,
              #feda3b 2.67%,
              #ef5541 38.9%,
              #801fdb 77.17%,
              #7e2a89 98.46%
            ) !important;
            border: none !important;
            color: #fff !important;
            font-size: 14px !important;
            font-weight: 500 !important;
            line-height: 20px !important;
            letter-spacing: -0.056px !important;
          }
        }

        @media (min-width: 640px) and (max-width: 900px) {
          .partners__logo-card {
            padding: 10px;
          }

          .partners__logo-img {
            object-fit: contain;
          }
        }
      `}</style>
    </section>
  )
}
