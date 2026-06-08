'use client'

import type { Competition } from '@/entities/competition'
import { getChampHeroContent } from '../model/champ-page-content'

interface ChampPageMobileMetaProps {
  competition: Competition
}

export function ChampPageMobileMeta({ competition }: ChampPageMobileMetaProps) {
  const { daysLeftLabel, organizerLabel, prizeLabel } = getChampHeroContent(competition)

  return (
    <section
      className="champ-mobile-meta box-border w-full px-5 py-2.5 md:hidden"
      aria-label="Competition information"
      data-node-id="2301:2513"
    >
      <div className="flex w-full flex-col items-start gap-1.5" data-node-id="2301:2514">
        <div className="flex h-[34px] items-center gap-2.5" data-node-id="2301:2515">
          <img
            src="/new-icons/clock-filled.svg"
            alt=""
            width={26}
            height={26}
            className="h-[26px] w-[26px] shrink-0"
            aria-hidden
          />
          <span
            className="font-inter text-2xl font-normal leading-8 tracking-[-0.48px] text-white"
            data-node-id="2301:2517"
          >
            {daysLeftLabel}
          </span>
        </div>

        <div className="flex h-[34px] items-center gap-2.5" data-node-id="2301:2518">
          <img
            src="/new-icons/person-filled.svg"
            alt=""
            width={26}
            height={26}
            className="h-[26px] w-[26px] shrink-0"
            aria-hidden
          />
          <span
            className="font-inter text-2xl font-normal leading-8 tracking-[-0.48px] text-white"
            data-node-id="2301:2520"
          >
            {organizerLabel}
          </span>
        </div>

        {prizeLabel ? (
          <div className="flex min-h-[31px] items-center gap-2.5" data-node-id="2301:2521">
            <img
              src="/new-icons/ruble-circle.svg"
              alt=""
              width={26}
              height={26}
              className="h-[26px] w-[26px] shrink-0"
              aria-hidden
            />
            <span
              className="break-words font-inter text-2xl font-normal leading-8 tracking-[-0.48px] text-white"
              data-node-id="2301:2523"
            >
              {prizeLabel}
            </span>
          </div>
        ) : null}
      </div>
    </section>
  )
}
