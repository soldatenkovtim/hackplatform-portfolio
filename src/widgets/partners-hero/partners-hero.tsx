'use client'

import { Inter_Tight } from '@/shared/lib/app-fonts'
import { PartnershipScrollButton } from '@/shared/ui/partnership-scroll-button'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export function PartnersHero() {
  return (
    <section className="partners-hero">
      <div className="partners-hero__content">
        <div className="text-content">
          <h1 className={`hero-title ${interTight.className}`}>Partners</h1>

          <p className="hero-description">
            <span className="hero-description__mobile">
              We work with leading companies
              <br aria-hidden />
              and organizations that provide real challenges, data, and opportunities
              <br aria-hidden />
              to grow skills in data analysis and machine learning.
            </span>
            <span className="hero-description__desktop">We work with leading companies and organizations that<br />provide real challenges, data, and opportunities to grow<br />skills in data analysis and machine learning.</span>
          </p>

          <PartnershipScrollButton className="cta-button">
            Become a partner
          </PartnershipScrollButton>
        </div>
      </div>

      <div className="hero-image" aria-hidden="true">
        <img
          className="hero-image__img hero-image__img--mobile"
          src="/hero-blocks/BG4.webp"
          alt=""
          width={2433}
          height={1534}
          decoding="async"
        />
        <img
          className="hero-image__img hero-image__img--desktop"
          src="/hero-blocks/hero-block3.webp"
          alt=""
          decoding="async"
        />
      </div>

      <style jsx>{`
        /* ===== Mobile-first — Figma 376px ===== */
        .partners-hero {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          width: 100%;
          background-color: #000;
          overflow: hidden;
        }

        .partners-hero__content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          width: 100%;
          max-width: none;
          padding: 100px 20px 10px;
          box-sizing: border-box;
        }

        .text-content {
          display: flex;
          flex-direction: column;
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
          bottom: 0;
          left: -37.91%;
          width: 166.78%;
          height: 110%;
          max-width: none;
          object-fit: cover;
        }

        /* BG4 (кони) — почти квадратная картинка, лёгкий зум */
        .hero-image__img--mobile {
          left: -10%;
          bottom: -8%;
          width: 120%;
          height: 120%;
          object-fit: contain;
          object-position: center bottom;
        }

        .hero-description__desktop {
          display: none;
        }

        .hero-image__img--desktop {
          display: none;
        }

        /* ===== Tablet (640px+) — image becomes bg overlay ===== */
        @media (min-width: 640px) {
          .partners-hero {
            background-color: #0d0512;
          }

          .partners-hero__content {
            max-width: none;
            padding: 222px 24px 64px;
            min-height: 650px;
          }

          .text-content {
            gap: 24px;
            max-width: 1130px;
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

          .hero-description__mobile {
            display: none;
          }

          .hero-description__desktop {
            display: inline;
          }

          .hero-image__img--mobile {
            display: none;
          }

          .hero-image__img--desktop {
            display: block;
            position: absolute;
            left: 0;
            top: -120px;
            bottom: 0;
            width: 100%;
            height: calc(100% + 120px);
            max-width: none;
            object-fit: cover;
            object-position: 70% center;
          }
        }

        /* ===== Medium desktop (768px+) ===== */
        @media (min-width: 768px) {
          .partners-hero__content {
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

        /* ===== Large desktop (1024px+) ===== */
        @media (min-width: 1024px) {
          .partners-hero__content {
            padding: 278px 40px 422px max(40px, (100% - 1130px) / 2);
            min-height: 852px;
          }

          .text-content {
            margin-top: 0;
          }

          .hero-title {
            font-size: 62px;
            line-height: 64px;
            letter-spacing: -1.24px;
          }

          .hero-image__img--desktop {
            object-position: 70% center;
          }
        }
      `}</style>

      <style jsx global>{`
        .partners-hero .cta-button {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 42px;
          padding: 16px 24px;
          border-radius: 8px;
          box-sizing: border-box;
          background: linear-gradient(
            -16.23deg,
            #feda3b 2.67%,
            #ef5541 38.9%,
            #801fdb 77.17%,
            #7e2a89 98.46%
          );
          text-decoration: none;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          transition: opacity 0.2s ease, transform 0.1s ease;
          align-self: stretch;
        }

        .partners-hero .cta-button:hover {
          opacity: 0.92;
        }

        .partners-hero .cta-button:active {
          transform: scale(0.98);
        }

        @media (min-width: 640px) {
          .partners-hero .cta-button {
            width: auto;
            height: auto;
            padding: 16px 24px;
            color: #fff;
            align-self: flex-start;
          }
        }
      `}</style>
    </section>
  )
}
