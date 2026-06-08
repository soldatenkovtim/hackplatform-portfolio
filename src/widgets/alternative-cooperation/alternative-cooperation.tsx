'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import {
  cooperationBulletsListItemStyle,
  cooperationBulletsListStyle,
  cooperationOutlineButtonStyle,
} from '@/widgets/alternative-cooperation/cooperation-outline-button-style'
import { buildAuthHref } from '@/shared/lib/auth-routes'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const REGISTER_HREF = buildAuthHref({ mode: 'register' })

const TRADERS_BULLETS = [
  <>
    Grow your network in the HackPlatform community — expand
    <br />
    professional connections and exchange insights.
  </>,
  <>
    Share deep market understanding — technologies, trends,
    <br />
    and regulatory requirements.
  </>,
  <>
    Run due diligence and evaluate business models — analyze
    <br />
    startup scalability and prospects, identify risks,
    <br />
    and suggest improvements.
  </>,
  <>
    Lead negotiations — engage with founders, investors,
    <br />
    and startup teams.
  </>,
]

type CardId = 'entrepreneurs' | 'traders' | 'fintech-experts'

const cards = [
  {
    id: 'entrepreneurs' as const,
    bg: '#131217',
    imagePosition: 'right' as const,
    image: '/cooperation/entrepreneurs.png',
    mobileTitle: 'For entrepreneurs',
    mobileDescription: (
      <>
        Launch and grow products with HackPlatform: from an idea
        <br />
        to a full partnership. You bring a hypothesis, MVP,
        <br />
        or a ready solution — we provide resources, expertise,
        <br />
        and infrastructure. Multiple collaboration formats are available: from
        pilots
        <br />
        to investment and joint scaling. Entry is through a partnership application in your
        account.
      </>
    ),
    mobileDescLineHeight: 22,
    title: 'For entrepreneurs',
    description: (
      <>
        Launch and grow products with HackPlatform:
        <br />
        from an idea to a full partnership.
        <br />
        You bring a hypothesis, MVP, or a ready
        <br />
        solution — we provide resources, expertise,
        <br />
        and infrastructure.
        <br />
        <br />
        Multiple collaboration formats are available: from pilots
        <br />
        to investment and joint scaling.
        <br />
        Entry is through a partnership application in your account.
      </>
    ),
  },
  {
    id: 'traders' as const,
    bg: '#11100c',
    imagePosition: 'left' as const,
    image: '/cooperation/traders.png',
    mobileTitle: 'For traders',
    mobileDescription: (
      <>
        Develop trading ideas
        <br />
        and tools with HackPlatform:
        <br />
        from testing hypotheses to participating
        <br />
        in building new market solutions. You can join
        <br />
        activities, test approaches, work with real data
        <br />
        and infrastructure. Top results unlock access to resources, support, and deeper
        <br />
        collaboration with the team.
      </>
    ),
    mobileDescLineHeight: 24,
    title: 'Traders',
    description: (
      <>
        Develop trading ideas and tools together
        <br />
        with HackPlatform: from testing hypotheses to participating
        <br />
        in building new market solutions. You can
        <br />
        join activities, test approaches,
        <br />
        work with real data and infrastructure.
        <br />
        Top results unlock access to resources,
        <br />
        support, and deeper collaboration
        <br />
        with the team.
      </>
    ),
    bullets: TRADERS_BULLETS,
  },
  {
    id: 'fintech-experts' as const,
    bg: '#131114',
    imagePosition: 'right' as const,
    image: '/cooperation/fintech-experts.png',
    mobileTitle: 'For fintech experts',
    mobileDescription: (
      <>
        Participate in building and growing HackPlatform fintech products. Join development,
        analytics, and product work that shapes real company decisions. This collaboration format
        is for people who work with products and systems, not one-off tasks,
        <br />
        and is focused on long-term engagement.
      </>
    ),
    mobileDescLineHeight: 22,
    title: 'Fintech experts',
    description: (
      <>
        Participate in building and growing
        <br />
        HackPlatform fintech products. Join development, analytics,
        <br />
        and product work that shapes real company decisions.
        <br />
        This collaboration format is for people
        <br />
        who work with products and systems,
        <br />
        not one-off tasks, and is focused
        <br />
        on long-term engagement.
      </>
    ),
  },
] as const

export function AlternativeCooperation() {
  const [openId, setOpenId] = useState<CardId | null>(null)

  const toggleCard = (id: CardId) => {
    setOpenId((current) => (current === id ? null : id))
  }

  return (
    <section className="alt-cooperation">
      <div className="alt-cooperation__inner">
        <div className="alt-cooperation__header">
          <div className="alt-cooperation__glow alt-cooperation__glow--mobile" aria-hidden="true" />
          <h2 className={`alt-cooperation__title ${interTight.className}`}>
            Alternative ways to collaborate
          </h2>
          <p className="alt-cooperation__subtitle">
            All collaboration starts through your profile and submitting an application
          </p>
        </div>

        <div className="alt-cooperation__mobile">
          {cards.map((card) => {
            const isOpen = openId === card.id

            return (
              <article
                key={card.id}
                className={`alt-cooperation__m-card${isOpen ? ' alt-cooperation__m-card--open' : ''}`}
                style={{ backgroundColor: card.bg }}
              >
                <button
                  type="button"
                  className="alt-cooperation__m-trigger"
                  onClick={() => toggleCard(card.id)}
                  aria-expanded={isOpen}
                >
                  <h3 className="alt-cooperation__m-title">{card.mobileTitle}</h3>
                </button>
                <span className="alt-cooperation__m-chevron" aria-hidden="true">
                  <ChevronDown width={24} height={24} />
                </span>

                {isOpen && (
                  <div className="alt-cooperation__m-panel">
                    <p
                      className="alt-cooperation__m-desc"
                      style={{ lineHeight: `${card.mobileDescLineHeight}px` }}
                    >
                      {card.mobileDescription}
                    </p>

                    <Link
                      href={REGISTER_HREF}
                      className="alt-cooperation__m-cta"
                      style={cooperationOutlineButtonStyle}
                    >
                      Learn more
                    </Link>

                    <div className="alt-cooperation__m-media" aria-hidden="true">
                      <img
                        src={card.image}
                        alt=""
                        className={`alt-cooperation__m-img${card.id === 'traders' ? ' alt-cooperation__m-img--mirror' : ''}`}
                      />
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>

        <div className="alt-cooperation__desktop">
          {cards.map((card) => (
            <article
              key={card.id}
              className={`alt-cooperation__card alt-cooperation__card--image-${card.imagePosition}`}
              style={{ backgroundColor: card.bg }}
            >
              <div className="alt-cooperation__card-media" aria-hidden="true">
                <img src={card.image} alt="" className="alt-cooperation__card-img" />
              </div>

              <div className="alt-cooperation__card-body">
                <div className="alt-cooperation__card-text">
                  <h3 className="alt-cooperation__card-title">{card.title}</h3>
                  <p className="alt-cooperation__card-desc">{card.description}</p>
                  {'bullets' in card && card.bullets && (
                    <ul className="alt-cooperation__card-list" style={cooperationBulletsListStyle}>
                      {card.bullets.map((item, index) => (
                        <li
                          key={index}
                          style={
                            index === card.bullets.length - 1
                              ? { ...cooperationBulletsListItemStyle, marginBottom: 0 }
                              : cooperationBulletsListItemStyle
                          }
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <Link
                  href={REGISTER_HREF}
                  className="alt-cooperation__card-cta"
                  style={cooperationOutlineButtonStyle}
                >
                  Learn more
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      <style jsx global>{`
        a.alt-cooperation__card-cta:hover,
        a.alt-cooperation__m-cta:hover {
          opacity: 0.88;
        }

        ul.alt-cooperation__card-list li::marker {
          color: var(--text-base-secondary, rgba(255, 255, 255, 0.72));
        }

        @media (max-width: 639px) {
          a.alt-cooperation__m-cta {
            align-self: flex-start;
            width: fit-content;
            max-width: none;
            position: relative;
            z-index: 2;
            flex-shrink: 0;
          }

          .alt-cooperation__m-img--mirror {
            transform: scaleX(-1);
          }
        }
      `}</style>

      <style jsx>{`
        .alt-cooperation {
          width: 100%;
          background: #000;
          padding: 100px 0;
          box-sizing: border-box;
          position: relative;
          overflow: hidden;
        }

        .alt-cooperation__glow--mobile {
          display: none;
        }

        .alt-cooperation__inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
          width: 100%;
          max-width: 1130px;
          margin: 0 auto;
          padding: 0 40px;
          box-sizing: border-box;
          position: relative;
          z-index: 1;
        }

        .alt-cooperation__header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          text-align: center;
          width: 100%;
          position: relative;
        }

        .alt-cooperation__title {
          color: #fff;
          font-size: 52px;
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -1.04px;
          margin: 0;
        }

        .alt-cooperation__subtitle {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          margin: 0;
        }

        .alt-cooperation__mobile {
          display: none;
        }

        .alt-cooperation__desktop {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
        }

        .alt-cooperation__card {
          display: flex;
          flex-direction: row;
          align-items: stretch;
          justify-content: space-between;
          width: 100%;
          border-radius: 8px;
          overflow: hidden;
        }

        /* DOM: media → body; row = картинка слева; row-reverse = текст слева */
        .alt-cooperation__card--image-right {
          flex-direction: row-reverse;
        }

        .alt-cooperation__card-media {
          flex: 1 1 0;
          min-width: 0;
          min-height: 280px;
          position: relative;
          overflow: hidden;
        }

        .alt-cooperation__card-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
        }

        .alt-cooperation__card-body {
          flex: 1 1 0;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 20px;
          align-items: flex-start;
          padding: 54px;
          box-sizing: border-box;
        }

        .alt-cooperation__card--image-left .alt-cooperation__card-body {
          padding-left: 8px;
        }

        .alt-cooperation__card-text {
          display: flex;
          flex-direction: column;
          gap: 14px;
          width: 100%;
        }

        .alt-cooperation__card--image-left .alt-cooperation__card-text {
          gap: 28px;
        }

        .alt-cooperation__card-title {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 500;
          line-height: 28px;
          letter-spacing: -0.384px;
          margin: 0;
        }

        .alt-cooperation__card-desc {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          margin: 0;
        }

        @media (max-width: 900px) {
          .alt-cooperation__title {
            font-size: 36px;
            line-height: 40px;
            letter-spacing: -0.72px;
          }

          .alt-cooperation__inner {
            padding: 0 20px;
          }

          .alt-cooperation__card-body {
            padding: 32px 24px;
          }

          .alt-cooperation__card--image-left .alt-cooperation__card-body {
            padding-left: 24px;
          }
        }

        @media (max-width: 768px) {
          .alt-cooperation {
            padding: 80px 0;
          }

          .alt-cooperation__card,
          .alt-cooperation__card--image-right {
            flex-direction: column;
          }

          .alt-cooperation__card-media {
            min-height: 220px;
            order: -1;
          }

          .alt-cooperation__title {
            font-size: 28px;
            line-height: 32px;
          }
        }

        @media (max-width: 639px) {
          .alt-cooperation {
            padding: 60px 0;
          }

          .alt-cooperation__glow--mobile {
            display: block;
            position: absolute;
            left: 50%;
            top: 50%;
            width: 320px;
            height: 240px;
            transform: translate(-50%, -50%);
            pointer-events: none;
            z-index: 0;
            border-radius: 50%;
            background: radial-gradient(
              ellipse at center,
              rgba(235, 55, 75, 0.55) 0%,
              rgba(180, 35, 55, 0.38) 28%,
              rgba(100, 20, 40, 0.18) 52%,
              transparent 72%
            );
            filter: blur(36px);
          }

          .alt-cooperation__inner {
            gap: 32px;
            padding: 0 20px;
            max-width: none;
            width: 100%;
            margin: 0;
            align-items: stretch;
            box-sizing: border-box;
          }

          .alt-cooperation__header {
            gap: 16px;
            max-width: none;
            width: 100%;
            align-items: center;
            text-align: center;
            box-sizing: border-box;
          }

          .alt-cooperation__title,
          .alt-cooperation__subtitle {
            position: relative;
            z-index: 1;
          }

          .alt-cooperation__title {
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
            text-align: center;
          }

          .alt-cooperation__subtitle {
            max-width: none;
            text-align: center;
          }

          .alt-cooperation__desktop {
            display: none;
          }

          .alt-cooperation__mobile {
            display: flex;
            flex-direction: column;
            gap: 8px;
            width: 100%;
            max-width: none;
            box-sizing: border-box;
          }

          .alt-cooperation__m-card {
            position: relative;
            width: 100%;
            border-radius: 8px;
            overflow: hidden;
          }

          .alt-cooperation__m-card:not(.alt-cooperation__m-card--open) {
            min-height: 72px;
          }

          .alt-cooperation__m-trigger {
            display: flex;
            align-items: center;
            width: 100%;
            min-height: 72px;
            margin: 0;
            padding: 0 44px 0 20px;
            border: none;
            background: transparent;
            cursor: pointer;
            text-align: left;
            box-sizing: border-box;
          }

          .alt-cooperation__m-title {
            margin: 0;
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 20px;
            font-weight: 500;
            line-height: 1.3;
            letter-spacing: -0.32px;
            padding-right: 28px;
          }

          .alt-cooperation__m-chevron {
            position: absolute;
            top: 50%;
            right: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            color: rgba(255, 255, 255, 0.72);
            pointer-events: none;
            transform: translateY(-50%);
            transform-origin: center;
            transition: transform 0.25s ease;
          }

          .alt-cooperation__m-chevron :global(svg) {
            display: block;
            width: 24px;
            height: 24px;
          }

          .alt-cooperation__m-card--open .alt-cooperation__m-chevron {
            top: 33px;
            transform: translateY(-50%) rotate(180deg);
          }

          .alt-cooperation__m-panel {
            display: flex;
            flex-direction: column;
            gap: 14px;
            padding: 0 20px 20px;
            position: relative;
            z-index: 1;
          }

          .alt-cooperation__m-card--open .alt-cooperation__m-trigger {
            align-items: flex-start;
            min-height: 0;
            padding: 20px 44px 0 20px;
          }

          .alt-cooperation__m-card--open .alt-cooperation__m-panel {
            margin-top: 14px;
            gap: 20px;
            padding-bottom: 200px;
          }

          .alt-cooperation__m-desc {
            margin: 0;
            color: #6f6f7c;
            font-family: 'Inter', sans-serif;
            font-size: 16px;
            font-weight: 400;
            letter-spacing: -0.16px;
          }

          .alt-cooperation__m-media {
            position: absolute;
            right: 0;
            bottom: 0;
            width: 200px;
            height: 200px;
            pointer-events: none;
            display: flex;
            align-items: flex-end;
            justify-content: flex-end;
            overflow: hidden;
          }

          .alt-cooperation__m-img {
            width: 200px;
            height: 200px;
            object-fit: cover;
            pointer-events: none;
          }
        }
      `}</style>
    </section>
  )
}
