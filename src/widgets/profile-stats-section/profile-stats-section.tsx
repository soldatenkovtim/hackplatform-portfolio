'use client'

import Image from 'next/image'

const interFont = 'var(--font-inter), Inter, system-ui, sans-serif'
const PROFILE_STATS_GRADIENT = '/competitions/profile-stats-gradient.png'

export type ProfileStatItem = {
  value: number
  label: string
  description: string
}

type CompetitionLike = {
  status?: string
  score?: number
}

/** Собирает строки статистики из участий в соревнованиях */
export function buildProfileStatsFromCompetitions(
  competitions: CompetitionLike[],
): { rowPrimary: ProfileStatItem[]; rowLeaderboard: ProfileStatItem[] } {
  const participations = competitions.length
  const wins = competitions.filter(
    (c) => c.status === 'completed' && (c.score ?? 0) > 0,
  ).length
  const solutions = competitions.filter((c) => (c.score ?? 0) > 0).length
  const totalScore = competitions.reduce((sum, c) => sum + (c.score ?? 0), 0)

  return {
    rowPrimary: [
      {
        value: participations,
        label: 'Участий',
        description:
          'Столько раз вы участвовали в соревнованиях от наших партнеров',
      },
      {
        value: wins,
        label: 'Побед',
        description: 'Побед в соревнованиях по решению судей.',
      },
      {
        value: solutions,
        label: 'Решений',
        description:
          'Столько решений вы отправили в качестве финальной работы',
      },
      {
        value: totalScore,
        label: 'Общий счет',
        description:
          'Столько решений вы отправили в качестве финальной работы',
      },
    ],
    rowLeaderboard: [
      {
        value: 0,
        label: 'Вход в топ 3',
        description: 'Столько раз вы занимали лидирующие места',
      },
      {
        value: 0,
        label: 'Вход в топ 10',
        description: 'Побед в соревнованиях по решению судей.',
      },
      {
        value: 0,
        label: 'Вход в топ 50',
        description:
          'Столько решений вы отправили в качестве финальной работы',
      },
      {
        value: 0,
        label: 'Вход в топ 100',
        description:
          'Столько решений вы отправили в качестве финальной работы',
      },
    ],
  }
}

type ProfileStatsSectionProps = {
  rowPrimary: ProfileStatItem[]
  rowLeaderboard: ProfileStatItem[]
}

/** Перенос висящих «в», «по», «и» в подписях метрик. */
function renderStatDescription(description: string) {
  const worksInIdx = description.indexOf(' работы в ');
  if (worksInIdx !== -1) {
    return (
      <>
        <span className="block">{description.slice(0, worksInIdx)} работы</span>
        <span className="block">в {description.slice(worksInIdx + ' работы в '.length)}</span>
      </>
    );
  }

  const scorePoIdx = description.indexOf(' счёт по ');
  if (scorePoIdx !== -1) {
    return (
      <>
        <span className="block">{description.slice(0, scorePoIdx)} счёт</span>
        <span className="block">по {description.slice(scorePoIdx + ' счёт по '.length)}</span>
      </>
    );
  }

  const andIdx = description.indexOf(' соревнований и ');
  if (andIdx !== -1) {
    return (
      <>
        <span className="block">{description.slice(0, andIdx)} соревнований</span>
        <span className="block">и {description.slice(andIdx + ' соревнований и '.length)}</span>
      </>
    );
  }

  return description;
}

function StatColumn({ item }: { item: ProfileStatItem }) {
  return (
    <div className="flex w-[150px] min-w-0 flex-1 flex-col">
      <div className="flex flex-col justify-between gap-[19px]" style={{ minHeight: 99 }}>
        <p
          className="m-0 text-[36px] font-medium leading-[40px] tracking-[-1.04px] text-white sm:text-[52px] sm:leading-[56px]"
          style={{ fontFamily: interFont }}
        >
          {item.value}
        </p>
        <p
          className="m-0 whitespace-nowrap text-[16px] font-medium leading-[24px] tracking-[-0.28px] text-white sm:text-[20px]"
          style={{ fontFamily: interFont }}
        >
          {item.label}
        </p>
      </div>
      <p
        className="m-0 mt-3 text-[13px] font-normal leading-[20px] tracking-[-0.056px] sm:text-[14px]"
        style={{ fontFamily: interFont, color: 'rgba(255, 255, 255, 0.56)' }}
      >
        {renderStatDescription(item.description)}
      </p>
    </div>
  )
}

export function ProfileStatsSection({ rowPrimary, rowLeaderboard }: ProfileStatsSectionProps) {
  return (
    <div
      className="relative w-full overflow-hidden rounded-lg bg-[#151519]"
      data-node-id="1625:21749"
    >
      {/* Градиент — фоновое изображение */}
      <Image
        src={PROFILE_STATS_GRADIENT}
        alt=""
        fill
        className="pointer-events-none object-cover object-center"
        style={{ mixBlendMode: 'screen' }}
        priority
        aria-hidden
      />

      <div className="relative z-10 flex flex-col px-5 pb-10 pt-[30px] sm:px-[50px]">
        <h2
          className="m-0 text-[28px] font-medium leading-[34px] tracking-[-0.8px] text-white sm:text-[40px] sm:leading-[48px]"
          style={{ fontFamily: interFont }}
        >
          Статистика
        </h2>
        <p
          className="m-0 mt-2 text-[16px] font-medium leading-[24px] tracking-[-0.216px] sm:mt-3 sm:text-[18px]"
          style={{ fontFamily: interFont, color: 'rgba(255, 255, 255, 0.56)' }}
        >
          Статистика за всё время
        </p>

        {/* Первый ряд — Участий · Побед · Решений · Общий счёт */}
        <div className="mt-10 flex flex-wrap justify-between gap-x-6 gap-y-8 sm:mt-[70px]">
          {rowPrimary.map((item) => (
            <StatColumn key={item.label} item={item} />
          ))}
        </div>

        {/* Разделитель */}
        <div
          className="my-10 h-px w-full"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.05) 100%)',
          }}
          aria-hidden
        />

        {/* Второй ряд — Топ 3 · 10 · 50 · 100 */}
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-8">
          {rowLeaderboard.map((item) => (
            <StatColumn key={item.label} item={item} />
          ))}
        </div>
      </div>
    </div>
  )
}
