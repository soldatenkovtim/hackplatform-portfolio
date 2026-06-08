'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { buildAuthHref } from '@/shared/lib/auth-routes'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export function Hero() {
  const { data: session } = useSession()
  const isAuthenticated = !!session?.user

  return (
    <section className="hero-section">
      {/* Десктоп / планшет: фон поверх секции */}
      <div className="hero-background" aria-hidden />

      <div className="hero-copy">
        <div className="hero-content">
        <h1 className={`hero-title ${interTight.className}`}>
          <span className="hero-title-copy hero-title-copy--mobile-wide">
            Grow
            <br />
            <span className="hero-title-line-mid">with the largest fintech</span>
            <br />
            community
          </span>
          <span className="hero-title-copy hero-title-copy--mobile-narrow">
            Grow
            <br />
            with the largest
            <br />
            fintech community
          </span>
          <span className="hero-title-copy hero-title-copy--desktop">
            Grow
            <br />
            with the largest
            <br />
            fintech community
          </span>
        </h1>

        <p className="hero-description">
          <span className="hero-description-copy hero-description-copy--mobile-wide">
            We combine expertise, technology, and
            <br />
            partnership to help you
            <br />
            scale strong ideas, trading
            <br />
            strategies, and invest-tech.
          </span>
          <span className="hero-description-copy hero-description-copy--mobile-narrow">
            We combine expertise,
            <br />
            technology, and partnership
            <br />
            to help you scale
            <br />
            strong ideas, trading
            <br />
            strategies, and invest-tech.
          </span>
          <span className="hero-description-copy hero-description-copy--desktop">
            We combine expertise, technology, and partnership to help you
            <br />
            <span className="hero-description-desktop-line2">
              scale strong ideas, trading strategies, and&nbsp;invest&#8209;tech.
            </span>
          </span>
        </p>

        </div>

        {!isAuthenticated && (
          <div className="hero-cta-row">
            <Link href={buildAuthHref({ mode: 'register' })} className="hero-register-btn">
              Sign up
            </Link>
          </div>
        )}
      </div>

      {/* Мобилка: отдельный кроп из Figma, строго под контентом */}
      <div className="hero-image-mobile" aria-hidden>
        <img
          src="/hero-blocks/BG.webp"
          alt=""
          className="hero-image-mobile-img"
        />
      </div>

      <style jsx global>{`
        .hero-section {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-start;
          align-self: stretch;
          width: 100%;
          height: auto;
          min-height: 0;
          padding: 100px 0 0;
          gap: 0;
          background-color: #000;
          overflow: hidden;
        }

        .hero-background {
          display: none !important;
        }

        .hero-copy {
          position: relative;
          z-index: 3;
          display: flex;
          flex-direction: column;
          gap: 20px;
          width: 100%;
          flex-shrink: 0;
        }

        .hero-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-left: 20px;
          width: min(336px, calc(100% - 40px));
          max-width: 336px;
          padding: 0;
          box-sizing: border-box;
        }

        .hero-image-mobile {
          position: relative;
          z-index: 1;
          width: 100%;
          height: 350px;
          flex-shrink: 0;
          margin-top: 0;
          overflow: hidden;
        }

        .hero-image-mobile-img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center center;
          pointer-events: none;
        }

        .hero-title {
          align-self: stretch;
          color: #fff;
          font-family: 'Inter Tight', sans-serif;
          font-size: clamp(34px, 10.5vw, 40px);
          font-style: normal;
          font-weight: 400;
          line-height: 110%;
          letter-spacing: -0.8px;
          margin: 0;
        }

        .hero-title-copy--desktop,
        .hero-title-copy--mobile-narrow {
          display: none;
        }

        .hero-title-copy--mobile-wide {
          display: block;
        }

        .hero-title-line-mid {
          white-space: normal;
        }

        /* Узкие экраны: колонка уже 336px (viewport < 376px) */
        @media (max-width: 375px) {
          .hero-title-copy--mobile-wide {
            display: none;
          }

          .hero-title-copy--mobile-narrow {
            display: block;
          }
        }

        .hero-description {
          align-self: stretch;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-style: normal;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          margin: 0;
          max-width: none;
        }

        .hero-description-copy--desktop,
        .hero-description-copy--mobile-narrow {
          display: none;
        }

        .hero-description-copy--mobile-wide {
          display: block;
        }

        @media (max-width: 375px) {
          .hero-description-copy--mobile-wide {
            display: none;
          }

          .hero-description-copy--mobile-narrow {
            display: block;
          }
        }

        .hero-cta-row {
          width: 100%;
          padding: 0 20px;
          box-sizing: border-box;
        }

        .hero-register-btn {
          display: flex;
          height: 42px;
          padding: 16px 24px;
          box-sizing: border-box;
          justify-content: center;
          align-items: center;
          width: 100%;
          margin: 0;
          border-radius: 8px;
          background: linear-gradient(
            305deg,
            #feda3b -2.67%,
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
          position: relative;
          z-index: 2;
          flex-shrink: 0;
          white-space: nowrap;
        }

        /* Tablet+ — как в hero соревнований / багбаунти / партнёров */
        @media (min-width: 640px) {
          .hero-section {
            align-items: stretch;
            padding: 222px 24px 64px 24px;
            min-height: 650px;
            gap: 40px;
            background-color: #0d0512;
          }

          .hero-image-mobile {
            display: none;
          }

          .hero-background {
            display: block !important;
            position: absolute;
            inset: 0;
            background-image: url(/hero-blocks/hero-block.webp);
            background-size: cover;
            background-position: center center;
            background-repeat: no-repeat;
            pointer-events: none;
          }

          .hero-copy {
            width: 100%;
            max-width: 750px;
            margin: 0;
            padding: 0;
            gap: 24px;
          }

          .hero-content {
            margin-left: 0;
            width: 100%;
            max-width: none;
            gap: 24px;
            padding: 0;
          }

          .hero-cta-row {
            padding: 0;
          }

          .hero-register-btn {
            display: inline-flex !important;
            width: auto !important;
            height: auto !important;
            max-width: none !important;
            margin: 0 !important;
            padding: var(--spacing-m, 16px) var(--spacing-xl, 24px) !important;
            border-radius: var(--radius-buttonL, 12px) !important;
            background: var(
              --Marketing-Gradient-BG-01,
              linear-gradient(
                305deg,
                var(--gradients-bg-01-start, #feda3b) -2.67%,
                var(--gradients-bg-01-middle1, #ef5541) 38.9%,
                var(--gradients-bg-01-middle2, #801fdb) 77.17%,
                var(--gradients-bg-01-end, #7e2a89) 98.46%
              )
            ) !important;
            color: #fff !important;
          }

          .hero-title {
            font-size: 48px;
            line-height: 52px;
            letter-spacing: -0.96px;
          }

          .hero-title-copy--mobile-wide,
          .hero-title-copy--mobile-narrow {
            display: none;
          }

          .hero-title-copy--desktop {
            display: block;
          }

          .hero-description-copy--mobile-wide,
          .hero-description-copy--mobile-narrow {
            display: none;
          }

          .hero-description-copy--desktop {
            display: block;
          }

          .hero-description-desktop-line2 {
            display: inline;
          }

          .hero-description {
            font-size: 16px;
            line-height: 24px;
            letter-spacing: -0.16px;
            max-width: 520px;
          }

        }
        
        /* Desktop styles */
        @media (min-width: 768px) {
          .hero-section {
            padding: 40px 40px 40px max(40px, (100% - 1130px) / 2);
            min-height: 750px;
            gap: 50px;
          }

          .hero-copy {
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
            max-width: 600px;
          }

          .hero-description-desktop-line2 {
            white-space: nowrap;
          }
        }
        
        /* Large desktop styles */
        @media (min-width: 1024px) {
          .hero-section {
            height: 852px;
            min-height: 852px;
            padding: 278px 40px 422px max(40px, (100% - 1130px) / 2);
            gap: 50px;
          }

          .hero-copy {
            margin-top: 0;
          }

          .hero-title {
            font-size: 62px;
            line-height: 64px;
            letter-spacing: -1.24px;
          }
          
          .hero-description {
            max-width: 640px;
          }
        }
      `}</style>
    </section>
  )
}
