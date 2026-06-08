'use client'

import { Competition } from '@/entities/competition'
import { BugBountySeasonCountdownFlip } from '@/features/bug-bounty/ui/bug-bounty-season-countdown-flip'
import { BugBountySeasonCountdownFlipMobile } from '@/features/bug-bounty/ui/bug-bounty-season-countdown-flip-mobile'

interface ChampPageCountdownProps {
  competition: Competition
  /** Показывать таймер «До начала соревнования». */
  showStart: boolean
  /** Показывать таймер «До окончания соревнования». */
  showEnd: boolean
}

/**
 * Таймеры соревнования (только ПК): «До начала» и «До окончания».
 * Дизайн взят из таймеров баг-баунти (split-flap). Между hero и блоком описания.
 */
export function ChampPageCountdown({
  competition,
  showStart,
  showEnd,
}: ChampPageCountdownProps) {
  if (!showStart && !showEnd) return null

  const titleClassName =
    'w-full text-center font-[family-name:var(--font-inter-tight)] text-[62px] font-normal leading-[60px] tracking-[-1.24px] text-white'

  return (
    <>
      <div className="champ-countdown">
        <div className="champ-countdown-row">
          {showStart ? (
            <BugBountySeasonCountdownFlip
              title="Until competition starts"
              titleClassName={titleClassName}
              targetStartsAtIso={competition.startDate}
            />
          ) : null}
          {showEnd ? (
            <BugBountySeasonCountdownFlip
              title="Until competition ends"
              titleClassName={titleClassName}
              targetStartsAtIso={competition.endDate}
            />
          ) : null}
        </div>

        <style jsx>{`
          .champ-countdown {
            display: none;
          }

          .champ-countdown-row {
            display: flex;
            flex-wrap: wrap;
            align-items: flex-start;
            justify-content: center;
            gap: clamp(40px, 6vw, 96px);
            width: 100%;
            max-width: 1130px;
            margin: 0 auto;
            padding: 0 40px;
            box-sizing: border-box;
          }

          @media (min-width: 768px) {
            .champ-countdown {
              display: block;
              margin-top: 100px;
              margin-bottom: 45px;
            }
          }
        `}</style>
      </div>

      <div className="champ-countdown-mobile">
        {showStart ? (
          <div className="champ-countdown-mobile-item">
            <h3 className="champ-countdown-mobile-title">Until competition starts</h3>
            <div className="champ-countdown-flip">
              <BugBountySeasonCountdownFlipMobile
                targetStartsAtIso={competition.startDate}
                className="w-full"
              />
            </div>
          </div>
        ) : null}
        {showEnd ? (
          <div className="champ-countdown-mobile-item">
            <h3 className="champ-countdown-mobile-title">Until competition ends</h3>
            <div className="champ-countdown-flip">
              <BugBountySeasonCountdownFlipMobile
                targetStartsAtIso={competition.endDate}
                className="w-full"
              />
            </div>
          </div>
        ) : null}

        <style jsx>{`
          .champ-countdown-mobile {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 48px;
            width: 100%;
            padding: 44px 20px 0;
            box-sizing: border-box;
          }

          .champ-countdown-mobile-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 30px;
            width: 100%;
          }

          .champ-countdown-flip {
            display: flex;
            justify-content: center;
            width: 100%;
            transform: scale(1.18);
            transform-origin: center center;
            margin: 0;
          }

          .champ-countdown-mobile-title {
            margin: 0;
            width: 100%;
            text-align: center;
            color: #fff;
            font-family: Inter, sans-serif;
            font-size: 24px;
            font-weight: 600;
            line-height: 28px;
            letter-spacing: -0.384px;
          }

          @media (min-width: 768px) {
            .champ-countdown-mobile {
              display: none;
            }
          }
        `}</style>
      </div>
    </>
  )
}
