'use client'

import Link from 'next/link'
import type { BugBountyCatalogCard } from '@/shared/lib/bug-bounty/catalog'
import { formatSeasonTimingLabel } from '@/shared/lib/bug-bounty/catalog'
import { formatNumber } from '@/shared/lib/utils'

const CARD_COVER_SRC: Record<string, string> = {
  core-platform: '/assets/bugbounty-images/core-platformcard-bugbounty.png',
  strategy-lab: '/assets/bugbounty-images/strategy-lab-bugbounty.png',
}

const ICON_PRIZE = '/icons/prize-bugbounty.svg'
const ICON_COMPETITION = '/icons/integrations/activecompetition-bugbounty.svg'
const ICON_PERSON = '/icons/collab/person-bugbounty.svg'

function formatParticipantsLabel(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  let word = 'участников'
  if (mod100 < 11 || mod100 > 14) {
    if (mod10 === 1) word = 'участник'
    else if (mod10 >= 2 && mod10 <= 4) word = 'участника'
  }
  return `${formatNumber(count)} ${word}`
}

function renderFinamxSubtitleDesktop(subtitle: string) {
  const split = ' для работы на '
  const idx = subtitle.indexOf(split)
  if (idx === -1) return subtitle

  return (
    <>
      {subtitle.slice(0, idx + ' для работы'.length)}
      <br aria-hidden />
      {subtitle.slice(idx + ' для работы '.length)}
    </>
  )
}

function renderZiplimeSubtitleDesktop(subtitle: string) {
  const idxOn = subtitle.indexOf(' разваливается на ')
  const idxOr = subtitle.indexOf(' в данных или ')
  if (idxOn === -1 || idxOr === -1) return subtitle

  return (
    <>
      {subtitle.slice(0, idxOn + ' разваливается'.length)}
      <br aria-hidden />
      {subtitle.slice(idxOn + ' разваливается '.length, idxOr + ' в данных'.length)}
      <br aria-hidden />
      {subtitle.slice(idxOr + ' в данных '.length)}
    </>
  )
}

function renderZiplimeSubtitleMobile(subtitle: string) {
  const idxBut = subtitle.indexOf(' на бумаге, но ')
  const idxOn = subtitle.indexOf(' разваливается на ')
  const idxProblemIn = subtitle.indexOf(' вас. Проблема в ')
  if (idxBut === -1 || idxOn === -1) return subtitle

  const afterRealMarket = idxOn + ' разваливается на реальном'.length
  const tailAfterProblem = idxProblemIn !== -1 ? idxProblemIn + ' вас. Проблема '.length : -1

  return (
    <>
      {subtitle.slice(0, idxBut + ' на бумаге,'.length)}
      <br aria-hidden />
      {subtitle.slice(idxBut + ' на бумаге, '.length, afterRealMarket)}
      <br aria-hidden />
      {tailAfterProblem !== -1 ? (
        <>
          {subtitle.slice(afterRealMarket, idxProblemIn + ' вас. Проблема'.length)}
          <br aria-hidden />
          {subtitle.slice(tailAfterProblem)}
        </>
      ) : (
        subtitle.slice(afterRealMarket)
      )}
    </>
  )
}

function renderCardSubtitle(card: BugBountyCatalogCard) {
  if (card.id === 'core-platform') {
    return (
      <>
        <span className="bb-card-subtitle-view bb-card-subtitle-view--mobile">{card.subtitle}</span>
        <span className="bb-card-subtitle-view bb-card-subtitle-view--desktop">
          {renderFinamxSubtitleDesktop(card.subtitle)}
        </span>
      </>
    )
  }

  if (card.id === 'strategy-lab') {
    return (
      <>
        <span className="bb-card-subtitle-view bb-card-subtitle-view--mobile">
          {renderZiplimeSubtitleMobile(card.subtitle)}
        </span>
        <span className="bb-card-subtitle-view bb-card-subtitle-view--desktop">
          {renderZiplimeSubtitleDesktop(card.subtitle)}
        </span>
      </>
    )
  }

  return card.subtitle
}

interface BugBountyCardProps {
  card: BugBountyCatalogCard & { timingLabel?: string }
}

export function BugBountyCard({ card }: BugBountyCardProps) {
  const timingLabel = card.timingLabel ?? formatSeasonTimingLabel(card)
  const coverSrc = CARD_COVER_SRC[card.id] ?? CARD_COVER_SRC.core-platform

  return (
    <Link href={`/bugbounty/${card.id}`} className="bb-card">
      <div className="bb-card-image">
        <img src={coverSrc} alt={card.heroTitle} className="bb-card-cover" loading="lazy" decoding="async" />
      </div>
      <div className="bb-card-body">
        <div className="bb-card-text">
          <p className="bb-card-title">{card.title}</p>
          <p className="bb-card-subtitle">{renderCardSubtitle(card)}</p>
        </div>
        <div className="bb-card-meta">
          <span className="bb-card-meta-item">
            <img
              src={ICON_COMPETITION}
              alt=""
              width={24}
              height={24}
              className="bb-card-meta-icon bb-card-meta-icon--competition"
              aria-hidden
            />
            {timingLabel}
          </span>
          <span className="bb-card-meta-item">
            <img src={ICON_PERSON} alt="" width={26} height={26} className="bb-card-meta-icon bb-card-meta-icon--person" aria-hidden />
            {formatParticipantsLabel(card.participantsCount)}
          </span>
          <span className="bb-card-meta-item">
            <img src={ICON_PRIZE} alt="" width={26} height={26} className="bb-card-meta-icon bb-card-meta-icon--prize" aria-hidden />
            Приз: {card.reward}
          </span>
        </div>
        <span className="bb-card-button">Learn more</span>
      </div>

      <style jsx>{`
        :global(.bb-card) {
          display: flex;
          width: 100%;
          height: 100%;
          min-height: 480px;
          flex-direction: column;
          align-items: flex-start;
          flex-shrink: 0;
          border-radius: 4px;
          background: var(--premium-gray-dark-2, #151519);
          overflow: hidden;
          text-decoration: none;
          transition: transform 0.2s ease;
        }

        @media (min-width: 768px) {
          :global(.bb-card) {
            width: 401px;
            height: 807px;
            min-height: 807px;
            border-radius: 12px;
          }
        }

        :global(.bb-card:hover) {
          transform: translateY(-2px);
        }

        .bb-card-image {
          position: relative;
          width: 100%;
          height: 350px;
          flex-shrink: 0;
          overflow: hidden;
          background: #0d0512;
        }

        :global(.bb-card-cover) {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }

        .bb-card-body {
          display: flex;
          flex: 1 1 auto;
          flex-direction: column;
          align-items: flex-start;
          gap: 0;
          padding: 20px;
          width: 100%;
          min-height: 0;
          box-sizing: border-box;
        }

        @media (min-width: 768px) {
          .bb-card-body {
            padding: 24px 24px 28px;
          }
        }

        .bb-card-text {
          display: flex;
          flex-direction: column;
          gap: 10px;
          width: 100%;
          margin-bottom: 20px;
        }

        @media (min-width: 768px) {
          .bb-card-text {
            margin-bottom: 28px;
          }
        }

        .bb-card-title {
          color: var(--text-ondark-default, #fff);
          font-family: 'Inter', sans-serif;
          font-size: 28px;
          font-style: normal;
          font-weight: 500;
          line-height: 32px;
          letter-spacing: -0.504px;
          margin: 0;
        }

        .bb-card-subtitle {
          color: var(--text-ondark-secondary, rgba(255, 255, 255, 0.56));
          font-family: 'Inter', sans-serif;
          font-size: 15px;
          font-style: normal;
          font-weight: 400;
          line-height: 22px;
          letter-spacing: -0.09px;
          margin: 0;
        }

        :global(.bb-card-subtitle-view--mobile) {
          display: block;
        }

        :global(.bb-card-subtitle-view--desktop) {
          display: none;
        }

        @media (min-width: 768px) {
          :global(.bb-card-subtitle-view--mobile) {
            display: none;
          }

          :global(.bb-card-subtitle-view--desktop) {
            display: block;
          }
        }

        .bb-card-meta {
          display: flex;
          flex-direction: column;
          gap: 10px;
          width: 100%;
          margin-top: auto;
        }

        .bb-card-meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-ondark-secondary, rgba(255, 255, 255, 0.56));
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-style: normal;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
          leading-trim: both;
          text-edge: cap;
        }

        .bb-card-meta-icon {
          flex-shrink: 0;
          display: block;
        }

        .bb-card-meta-icon--competition {
          width: 24px;
          height: 24px;
          aspect-ratio: 1 / 1;
        }

        .bb-card-meta-icon--person,
        .bb-card-meta-icon--prize {
          width: 26px;
          height: 26px;
          aspect-ratio: 1 / 1;
        }

        .bb-card-button {
          display: flex;
          margin-top: 36px;
          padding: var(--spacing-s, 12px) var(--spacing-m, 16px);
          justify-content: center;
          align-items: center;
          align-self: flex-start;
          border-radius: var(--radius-buttonM, 8px);
          background: var(--button-bg-secondary-default, rgba(79, 79, 89, 0.24));
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.128px;
          transition: background-color 0.2s ease;
        }

        :global(.bb-card:hover) .bb-card-button {
          background: rgba(79, 79, 89, 0.4);
        }
      `}</style>
    </Link>
  )
}
