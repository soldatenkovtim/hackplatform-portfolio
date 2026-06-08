'use client'

import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'

function BackChevronIcon() {
  return (
    <svg
      className="back-button__icon"
      width="8"
      height="15"
      viewBox="0 0 7.6 14.6"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.34262 0.212161C7.66728 0.511844 7.68753 1.01797 7.38784 1.34263L1.88873 7.3L7.38784 13.2574C7.68753 13.582 7.66728 14.0882 7.34262 14.3878C7.01797 14.6875 6.51184 14.6673 6.21216 14.3426L0.212157 7.84263C-0.0707191 7.53618 -0.0707191 7.06383 0.212157 6.75738L6.21216 0.25738C6.51184 -0.0672767 7.01797 -0.0875218 7.34262 0.212161Z"
        fill="#A4A4B2"
      />
    </svg>
  )
}

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const FIGMA_OFFICIAL_SITE_CTA_GRADIENT =
  'linear-gradient(90deg, #7e2a89 0%, #801fdb 18%, #ef5541 58%, #feda3b 100%)'

const OAUTH_X_OFFICIAL_SITE_CTA_GRADIENT =
  'linear-gradient(-19.74deg, #feda3b 2.67%, #ef5541 38.9%, #801fdb 77.17%, #7e2a89 98.46%)'

export interface PartnerDetailHeroProps {
  name: string
  description: string
  descriptionMobile?: string
  website?: string
  heroImage?: string
  heroImageMobile?: string
  heroImagePosition?: string
  partnerSlug?: string
  backHref?: string
  ctaVariant?: 'default' | 'finam-x'
}

export function PartnerDetailHero({
  name,
  description,
  descriptionMobile,
  website,
  heroImage = '/hero-blocks/partners-hero.webp',
  heroImageMobile,
  heroImagePosition = '72% center',
  partnerSlug,
  backHref = '/partners',
  ctaVariant = 'default',
}: PartnerDetailHeroProps) {
  const isCorePlatformCta = ctaVariant === 'finam-x'

  return (
    <section
      className={`partner-detail-hero${isCorePlatformCta ? ' partner-detail-hero--finam-x' : ''}`}
    >
      <div className="pdh-content">
        <div className="hero-inner">
          <Link href={backHref} className="back-button" aria-label="Back">
            <span className="back-button__frame">
              <BackChevronIcon />
            </span>
          </Link>

          <div className="text-content">
            <h1 className={`hero-title ${interTight.className}`}>{name}</h1>
            <p className="hero-description">
              {descriptionMobile ? (
                <>
                  <span className="hero-description__mobile">{descriptionMobile}</span>
                  <span className="hero-description__desktop">{description}</span>
                </>
              ) : (
                description
              )}
            </p>
            {website && (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-cta"
              >
                Официальный сайт
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="hero-image" aria-hidden="true">
        {heroImageMobile && (
          <img
            className="hero-image__img-mobile"
            src={heroImageMobile}
            alt=""
            decoding="async"
          />
        )}
        <img
          className={`hero-image__img${partnerSlug ? ` hero-image__img--${partnerSlug}` : ''}${heroImageMobile ? ' hero-image__img--has-mobile' : ''}`}
          src={heroImage}
          alt=""
          decoding="async"
          style={{ objectPosition: heroImagePosition }}
        />
      </div>

      <style jsx>{`
        /* ===== Mobile-first ===== */
        .partner-detail-hero {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          width: 100%;
          background-color: #000;
          overflow: hidden;
        }

        .pdh-content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          width: 100%;
          max-width: none;
          padding: 100px 20px 10px;
          box-sizing: border-box;
        }

        .hero-inner {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 20px;
          width: 100%;
        }

        .text-content {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 20px;
          width: 100%;
        }

        .hero-title {
          margin: 0;
          color: #fff;
          font-family: 'Inter Tight', sans-serif;
          font-size: 40px;
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: -0.8px;
        }

        .hero-description {
          margin: 0;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          white-space: pre-line;
        }

        .hero-description__desktop {
          display: none;
        }

        .hero-image {
          position: relative;
          width: 100%;
          height: 350px;
          overflow: hidden;
          pointer-events: none;
        }

        .hero-image__img {
          position: absolute;
          bottom: -10%;
          left: -135%;
          width: 260%;
          height: 150%;
          max-width: none;
          object-fit: cover;
        }

        .hero-image__img-mobile {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          max-width: none;
          object-fit: cover;
          object-position: center;
        }

        /* Когда есть отдельная мобильная картинка — десктопную прячем на мобилке */
        .hero-image__img--has-mobile {
          display: none;
        }

        @media (max-width: 639px) {
          .hero-image__img--nordic-markets {
            left: -140%;
            width: 270%;
            height: 140%;
            bottom: -5%;
            top: auto;
          }
          .hero-image__img--finam-x {
            left: -140%;
            width: 270%;
            height: 140%;
            bottom: -5%;
            top: auto;
          }
        }

        /* ===== Tablet (640px+) — image becomes bg ===== */
        @media (min-width: 640px) {
          .hero-description__mobile {
            display: none;
          }

          .hero-description__desktop {
            display: inline;
          }

          .partner-detail-hero {
            background-color: #000;
          }

          .pdh-content {
            max-width: none;
            padding: 222px 24px 64px;
            min-height: 650px;
          }

          .hero-inner {
            width: 100%;
          }

          .text-content {
            gap: 24px;
            max-width: 750px;
          }

          .hero-title {
            font-size: 48px;
            line-height: 52px;
            letter-spacing: -0.96px;
          }

          .hero-description {
            font-size: 16px;
            line-height: 24px;
            letter-spacing: -0.16px;
          }

          .hero-image {
            position: absolute;
            inset: 0;
            height: auto;
          }

          .hero-image__img {
            left: 0;
            top: 0;
            bottom: auto;
            width: 100%;
            height: 100%;
          }

          .hero-image__img-mobile {
            display: none;
          }

          .hero-image__img--has-mobile {
            display: block;
          }

          /* Картинки партнёров: cover как в Figma, чуть приподняты, без рамок */
          .hero-image__img--finam,
          .hero-image__img--nordic-markets,
          .hero-image__img--finam-x {
            top: -15%;
            left: 0;
            width: 100%;
            height: 115%;
            object-fit: cover;
          }
        }

        /* ===== Medium desktop (768px+) ===== */
        @media (min-width: 768px) {
          .pdh-content {
            padding: 40px 40px 40px max(40px, (100% - 1130px) / 2);
            min-height: 750px;
          }

          .hero-inner {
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

        /* ===== Large desktop (1024px+) ===== */
        @media (min-width: 1024px) {
          .pdh-content {
            padding: 278px 40px 422px max(40px, (100% - 1130px) / 2);
            min-height: 852px;
          }

          .hero-inner {
            margin-top: 0;
          }

          .hero-title {
            font-size: 62px;
            line-height: 64px;
            letter-spacing: -1.24px;
          }
        }
      `}</style>

      <style jsx global>{`
        .partner-detail-hero .back-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          padding: 0;
          border: 1px solid rgba(255, 255, 255, 0.48);
          border-radius: 8px;
          background: rgba(192, 192, 204, 0.08);
          text-decoration: none;
          box-sizing: border-box;
          transition: background 0.2s ease, transform 0.1s ease;
          flex-shrink: 0;
        }

        .partner-detail-hero .back-button__frame {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
        }

        .partner-detail-hero .back-button__icon {
          display: block;
          flex-shrink: 0;
        }

        .partner-detail-hero .back-button:hover {
          background: rgba(89, 67, 119, 0.4);
        }

        .partner-detail-hero .back-button:active {
          transform: scale(0.97);
        }

        @media (max-width: 639px) {
          .partner-detail-hero .back-button {
            display: none;
          }
        }

        @media (min-width: 640px) {
          .partner-detail-hero .back-button {
            position: absolute;
            top: -68px;
            left: 0;
            width: 48px;
            height: 48px;
            border: none;
            background: rgba(89, 67, 119, 0.26);
          }
        }

        .partner-detail-hero .hero-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 56px;
          padding: 16px 32px;
          border: none;
          border-radius: 12px;
          background: ${FIGMA_OFFICIAL_SITE_CTA_GRADIENT};
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          text-decoration: none;
          white-space: nowrap;
          box-sizing: border-box;
          cursor: pointer;
          transition: opacity 0.2s ease, transform 0.1s ease;
          align-self: flex-start;
        }

        .partner-detail-hero--finam-x .hero-cta {
          border-radius: 8px;
          padding: 16px 24px;
          background: ${OAUTH_X_OFFICIAL_SITE_CTA_GRADIENT};
          color: #fff;
        }

        .partner-detail-hero .hero-cta:hover {
          opacity: 0.92;
        }

        .partner-detail-hero .hero-cta:active {
          transform: scale(0.98);
        }
      `}</style>
    </section>
  )
}
