'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { Competition, formatCompetitionScoreValue } from '@/entities/competition'
import { getCompetitionPath } from '@/entities/competition/lib/competition-slug'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })
import {
  formatPinnedLeaderboardPosition,
  shouldShowPinnedLeaderboardRow,
} from '@/shared/lib/leaderboard-pinned-row'
import { truncateMobileRatingNickname } from '@/shared/lib/mobile-rating-nickname'

const ROW_COUNT = 5

const GRID_COLS = 'grid grid-cols-[60px_1fr_60px] items-center'

interface LeaderboardEntry {
  userId: string
  position: number
  name: string
  username: string | null
  avatar: string | null
  score: number
}

interface ChampPageRatingTabMobileProps {
  competition: Competition
}

function MobileNameCell({
  name,
  username,
}: {
  name: string
  username?: string | null
}) {
  const displayName = username?.trim() || name
  const inner = (
    <>
      <span
        aria-hidden
        className="block text-[10px] font-medium uppercase invisible select-none leading-[22px]"
        style={{ letterSpacing: '-0.16px' }}
      >
        Participant
      </span>
      <div className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center whitespace-nowrap min-w-0">
        {username ? (
          <Link
            href={`/id/${username}`}
            className="text-white text-[15px] font-normal leading-[22px] whitespace-nowrap overflow-hidden text-ellipsis no-underline"
          >
            {truncateMobileRatingNickname(displayName)}
          </Link>
        ) : (
          <span className="text-white text-[15px] font-normal leading-[22px] whitespace-nowrap overflow-hidden text-ellipsis">
            {truncateMobileRatingNickname(displayName)}
          </span>
        )}
      </div>
    </>
  )

  return (
    <div className="flex items-center justify-center min-w-0">
      <div className="relative inline-block">
        {inner}
      </div>
    </div>
  )
}

export function ChampPageRatingTabMobile({ competition }: ChampPageRatingTabMobileProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showFullTable, setShowFullTable] = useState(false)

  const scoringMode = competition.scoringMode ?? 'score'
  const scoreColumnLabel = scoringMode === 'profit_loss' ? 'P / L, %' : 'Points'

  useEffect(() => {
    let cancelled = false

    const loadLeaderboard = async () => {
      try {
        setIsLoading(true)
        const response = await fetch(
          `/api/competitions/${encodeURIComponent(competition.id)}/leaderboard`,
        )
        if (response.ok) {
          const data = await response.json()
          if (!cancelled) setEntries(data.entries || [])
        }
      } catch (error) {
        console.error('Error loading competition leaderboard:', error)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadLeaderboard()
    return () => { cancelled = true }
  }, [competition.id])

  const userEmail = session?.user?.email?.toLowerCase()
  const currentUserEntry = userEmail
    ? entries.find((e) => e.userId.toLowerCase() === userEmail)
    : undefined
  const previewEntries = entries.slice(0, ROW_COUNT)
  const visibleEntries = showFullTable ? entries : previewEntries
  const canToggleFullTable = entries.length > ROW_COUNT
  const previewWithYouFlag = previewEntries.map((entry) => ({
    ...entry,
    isCurrentUser: Boolean(userEmail && entry.userId.toLowerCase() === userEmail),
  }))
  const showPinnedYouRow = !showFullTable && shouldShowPinnedLeaderboardRow(Boolean(session?.user), previewWithYouFlag)
  const youDisplayName =
    currentUserEntry?.username?.trim() ||
    (session?.user as { username?: string } | undefined)?.username?.trim() ||
    currentUserEntry?.name?.trim() ||
    session?.user?.name?.trim() ||
    'You'

  const handleFullTableClick = () => {
    if (session?.user) {
      setShowFullTable((v) => !v)
      return
    }
    router.push(`/auth?callbackUrl=${encodeURIComponent(getCompetitionPath(competition))}`)
  }

  return (
    <section
      className="relative w-full overflow-hidden md:hidden"
      style={{ backgroundColor: '#000000' }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/competitions/rating-glow.png"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-left-top -scale-y-100"
        style={{ mixBlendMode: 'lighten', opacity: 0.85 }}
        decoding="async"
      />

      <div className="relative z-10 w-full flex flex-col px-5 pt-0 pb-[60px]">
        <h2 className={`${interTight.className} m-0 mb-6 text-center text-white text-[30px] font-normal leading-[1.1] tracking-[-0.6px]`}>Rating</h2>

        {/* Header */}
        <div className={`${GRID_COLS} w-full mb-[12px]`}>
          <span className="leaderboard-header__cell text-left pl-5">Position</span>
          <span className="leaderboard-header__cell text-center">Participant</span>
          <span className="leaderboard-header__cell text-right pr-5 whitespace-nowrap">
            {scoreColumnLabel}
          </span>
        </div>

        {/* Rows */}
        <div className="flex w-full flex-col gap-[10px]">
          {isLoading ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white/60 animate-spin" />
            </div>
          ) : (
            <>
              {visibleEntries.map((user, i) => {
                const pos = i + 1
                const isCurrentUser = Boolean(user && userEmail && user.userId.toLowerCase() === userEmail)
                return (
                  <div
                    key={user.userId}
                    className={`leaderboard-row ${GRID_COLS} min-h-[46px] rounded-[8px]`}
                  >
                    <div className={`flex items-center pl-5 ${isCurrentUser ? 'gap-[30px]' : ''}`}>
                      <span className="text-white text-[15px] font-normal leading-[22px]">
                        {user.position || pos}
                      </span>
                      {isCurrentUser ? (
                        <span
                          className="text-[15px] font-normal leading-[22px]"
                          style={{ color: 'rgba(255, 255, 255, 0.56)' }}
                        >
                          You
                        </span>
                      ) : null}
                    </div>

                    <MobileNameCell name={user.name} username={user.username} />

                    <span className="text-white text-[15px] font-normal leading-[22px] text-right pr-5">
                      {formatCompetitionScoreValue(user.score, scoringMode)}
                    </span>
                  </div>
                )
              })}

              {showPinnedYouRow && (
                <div className={`leaderboard-row ${GRID_COLS} min-h-[46px] rounded-[8px]`}>
                  <div className="flex items-center gap-[30px] pl-5">
                    <span className="text-white text-[15px] font-normal leading-[22px]">
                      {formatPinnedLeaderboardPosition(currentUserEntry?.position)}
                    </span>
                    <span
                      className="text-[15px] font-normal leading-[22px]"
                      style={{ color: 'rgba(255, 255, 255, 0.56)' }}
                    >
                      You
                    </span>
                  </div>

                  <MobileNameCell name={youDisplayName} />

                  <span className="text-white text-[15px] font-normal leading-[22px] text-right pr-5">
                    {currentUserEntry
                      ? formatCompetitionScoreValue(currentUserEntry.score, scoringMode)
                      : '—'}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {!isLoading && canToggleFullTable && (
          <button
            type="button"
            className="mobile-full-table-btn"
            onClick={handleFullTableClick}
          >
            {showFullTable ? 'Hide' : 'Full table'}
          </button>
        )}
      </div>

      <style jsx>{`
        section {
          margin-left: -20px;
          margin-right: -20px;
          width: calc(100% + 40px);
        }

        .leaderboard-header__cell {
          color: rgba(255, 255, 255, 0.56);
          font-size: 10px;
          font-weight: 500;
          line-height: 28px;
          text-transform: uppercase;
          letter-spacing: -0.16px;
        }

        .leaderboard-row {
          background-color: rgba(0, 0, 0, 0.56);
        }

        .mobile-full-table-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          align-self: center;
          margin-top: 16px;
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          background: #2f2f37;
          color: #ebebf2;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .mobile-full-table-btn:active {
          background: #383840;
        }
      `}</style>
    </section>
  )
}
