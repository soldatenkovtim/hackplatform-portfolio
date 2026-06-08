'use client'

import Image from 'next/image'

const interFont = 'var(--font-inter), Inter, system-ui, sans-serif'

export type ProfileBadgeImageVariant = 'cover' | 'star-offset'

export type ProfileBadgeItem = {
  id: string
  label: string
  imageSrc: string
  figmaNodeId?: string
  imageVariant?: ProfileBadgeImageVariant
}

/** Бейджи профиля — Figma 1625:21684; карточки 1625:21696, 1625:21699 */
export const PROFILE_BADGE_ITEMS: ProfileBadgeItem[] = [
  {
    id: 'start',
    label: 'начало положено',
    imageSrc: '/badges/badge-pawn.png',
    figmaNodeId: '1625:21696',
    imageVariant: 'cover',
  },
  {
    id: 'branding-son',
    label: 'Сын Брендинга',
    imageSrc: '/badges/badge-branding-star.png',
    figmaNodeId: '1625:21699',
    imageVariant: 'star-offset',
  },
]

type ProfileBadgesSectionProps = {
  badges?: ProfileBadgeItem[]
  isPublic?: boolean
  canEdit?: boolean
  onEditClick?: () => void
}

function BadgeCardIcon({ badge }: { badge: ProfileBadgeItem }) {
  if (badge.imageVariant === 'star-offset') {
    return (
      <div className="relative size-[90px] shrink-0">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image
            src={badge.imageSrc}
            alt={badge.label}
            width={90}
            height={90}
            className="absolute left-0 top-[4.54%] size-full max-w-none"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="relative size-[90px] shrink-0">
      <Image
        src={badge.imageSrc}
        alt={badge.label}
        fill
        className="object-cover"
        sizes="90px"
      />
    </div>
  )
}

function ProfileBadgeCard({ badge }: { badge: ProfileBadgeItem }) {
  const isStarCard = badge.imageVariant === 'star-offset'

  return (
    <div
      className={`flex w-[157.5px] shrink-0 flex-col items-center gap-[6.75px] rounded-[18px] bg-[#1a1a1f] px-[28.125px] py-[13.5px]${isStarCard ? ' h-[150.75px]' : ''}`}
      data-node-id={badge.figmaNodeId}
    >
      <BadgeCardIcon badge={badge} />
      <div
        className="flex w-[126px] shrink-0 flex-col justify-center break-words text-center leading-[0]"
        style={{ fontFamily: interFont }}
      >
        <p
          className="m-0 text-[11.25px] font-medium uppercase not-italic leading-[27px] tracking-[-0.1575px]"
          style={{ color: 'rgba(255, 255, 255, 0.82)' }}
        >
          {badge.label}
        </p>
      </div>
    </div>
  )
}

export function ProfileBadgesSection({
  badges = PROFILE_BADGE_ITEMS,
  isPublic = true,
  canEdit = false,
  onEditClick,
}: ProfileBadgesSectionProps) {
  return (
    <div className="flex w-full flex-col px-4 sm:px-10 pt-[6px] sm:pt-[26px] pb-6 sm:pb-[40px]">
      <div className="flex w-full flex-wrap content-start items-start gap-x-5 gap-y-10">
        <div className="flex h-[77px] w-full min-w-0 shrink-0 flex-col items-start justify-center">
          <div className="flex w-full flex-col gap-5">
            <div className="flex w-full items-start justify-between">
              <div className="flex items-center gap-5">
                <h2
                  className="m-0 whitespace-nowrap text-[28px] font-medium not-italic leading-[32px] tracking-[-0.504px] text-white"
                  style={{ fontFamily: interFont }}
                >
                  Бейджи
                </h2>
                {isPublic && (
                  <span
                    className="inline-flex shrink-0 flex-col items-center justify-center rounded-lg px-2 py-1 text-[15px] font-normal not-italic leading-[22px] tracking-[-0.09px] whitespace-nowrap"
                    style={{
                      fontFamily: interFont,
                      backgroundColor: 'rgba(147, 196, 252, 0.1)',
                      color: '#93c4fc',
                    }}
                  >
                    Публично
                  </span>
                )}
              </div>
              {canEdit && onEditClick && (
                <button
                  type="button"
                  onClick={onEditClick}
                  className="m-0 shrink-0 cursor-pointer border-0 bg-transparent p-0 text-[17px] font-normal not-italic leading-[24px] tracking-[-0.17px] whitespace-nowrap hover:underline"
                  style={{
                    fontFamily: interFont,
                    color: 'rgba(255, 255, 255, 0.72)',
                  }}
                >
                  Изменить
                </button>
              )}
            </div>
            <p
              className="m-0 w-full text-[17px] font-normal not-italic leading-[24px] tracking-[-0.17px] break-words"
              style={{
                fontFamily: interFont,
                color: 'rgba(255, 255, 255, 0.72)',
              }}
            >
              Полученные достижения в виде значков достижения
            </p>
          </div>
        </div>

        {badges.map((badge) => (
          <ProfileBadgeCard key={badge.id} badge={badge} />
        ))}
      </div>
    </div>
  )
}
