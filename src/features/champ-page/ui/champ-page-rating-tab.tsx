'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Competition, formatCompetitionScoreValue } from '@/entities/competition'
import { getCompetitionPath } from '@/entities/competition/lib/competition-slug'
import {
  formatPinnedLeaderboardPosition,
  shouldShowPinnedLeaderboardRow,
} from '@/shared/lib/leaderboard-pinned-row'
import { UserAvatar } from '@/shared/ui'

const PREVIEW_ROW_COUNT = 5
/** Figma: расстояние от колонки «Позиция» до аватарки участника */
const POSITION_COL_WIDTH_PX = 258

interface LeaderboardEntry {
  userId: string
  position: number
  name: string
  username: string | null
  avatar: string | null
  score: number
}

interface ChampPageRatingTabProps {
  competition: Competition
}

function renderPositionMedal(position: number | undefined) {
  if (position === 1) {
    return <div className="champ-rating-medal" style={{ backgroundColor: '#ffd900' }} />
  }
  if (position === 2) {
    return <div className="champ-rating-medal" style={{ backgroundColor: '#a1a1a1' }} />
  }
  if (position === 3) {
    return <div className="champ-rating-medal" style={{ backgroundColor: '#bc6d00' }} />
  }
  return null
}

function RatingRow({
  user,
  scoringMode,
  isCurrentUser = false,
}: {
  user: LeaderboardEntry
  scoringMode: Competition['scoringMode']
  isCurrentUser?: boolean
}) {
  const displayName = user.username?.trim() || user.name
  return (
    <div className={`champ-rating-row${isCurrentUser ? ' champ-rating-row-you' : ''}`}>
      <div className="champ-rating-cell-pos">
        <div className="champ-rating-cell-pos-top">
          <span className="champ-rating-pos-num">{user.position}</span>
          {isCurrentUser ? <span className="champ-rating-you-label">You</span> : null}
        </div>
        {renderPositionMedal(user.position)}
      </div>

      <div className="champ-rating-cell-user">
        {user.username ? (
          <Link href={`/id/${user.username}`} className="champ-rating-user-link">
            <div className="champ-rating-avatar">
              <UserAvatar
                src={user.avatar}
                alt={displayName}
                className="size-full rounded-[10px] object-cover"
              />
            </div>
            <span className="champ-rating-name">{displayName}</span>
          </Link>
        ) : (
          <div className="champ-rating-user-link">
            <div className="champ-rating-avatar">
              <UserAvatar
                src={user.avatar}
                alt={displayName}
                className="size-full rounded-[10px] object-cover"
              />
            </div>
            <span className="champ-rating-name">{displayName}</span>
          </div>
        )}
      </div>

      <span className="champ-rating-cell-score">
        {formatCompetitionScoreValue(user.score, scoringMode)}
      </span>
    </div>
  )
}

export function ChampPageRatingTab({ competition }: ChampPageRatingTabProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showFullTable, setShowFullTable] = useState(false)

  const scoringMode = competition.scoringMode ?? 'score'
  const scoreColumnLabel = scoringMode === 'profit_loss' ? 'P / L, %' : 'Points'

  useEffect(() => {
    setShowFullTable(false)
  }, [competition.id])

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
          if (!cancelled) {
            setEntries(data.entries || [])
          }
        }
      } catch (error) {
        console.error('Error loading competition leaderboard:', error)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadLeaderboard()
    return () => {
      cancelled = true
    }
  }, [competition.id])

  const userEmail = session?.user?.email?.toLowerCase()
  const currentUserEntry = userEmail
    ? entries.find((e) => e.userId.toLowerCase() === userEmail)
    : undefined
  const previewTopEntries = entries.slice(0, PREVIEW_ROW_COUNT)
  const visibleEntries = showFullTable ? entries : previewTopEntries
  const canToggleFullTable = entries.length > PREVIEW_ROW_COUNT
  const previewWithYouFlag = previewTopEntries.map((entry) => ({
    ...entry,
    isCurrentUser: Boolean(userEmail && entry.userId.toLowerCase() === userEmail),
  }))
  const showPinnedYouRow =
    !showFullTable && shouldShowPinnedLeaderboardRow(Boolean(session?.user), previewWithYouFlag)
  const youDisplayName =
    currentUserEntry?.username?.trim() ||
    (session?.user as { username?: string } | undefined)?.username?.trim() ||
    currentUserEntry?.name?.trim() ||
    session?.user?.name?.trim() ||
    'You'
  const handleFullTableClick = () => {
    if (session?.user) {
      setShowFullTable((value) => !value)
      return
    }
    router.push(`/auth?callbackUrl=${encodeURIComponent(getCompetitionPath(competition))}`)
  }

  return (
    <section className="champ-rating" data-node-id="2182:45598">
      <div className="champ-rating-inner">
        <div className="champ-rating-table">
          <div className="champ-rating-header">
            <span className="champ-rating-header-col champ-rating-col-pos">Position</span>
            <span className="champ-rating-header-col champ-rating-col-user">Participant</span>
            <span className="champ-rating-header-col champ-rating-col-score">{scoreColumnLabel}</span>
          </div>

          <div className="champ-rating-rows">
            {isLoading ? (
              <div className="champ-rating-loading">Loading...</div>
            ) : (
              <>
                {visibleEntries.map((user) => (
                  <RatingRow
                    key={user.userId}
                    user={user}
                    scoringMode={scoringMode}
                    isCurrentUser={Boolean(userEmail && user.userId.toLowerCase() === userEmail)}
                  />
                ))}

                {showPinnedYouRow && (
                  <div className="champ-rating-row champ-rating-row-you">
                    <div className="champ-rating-cell-pos">
                      <div className="champ-rating-cell-pos-top">
                        <span className="champ-rating-pos-num">
                          {formatPinnedLeaderboardPosition(currentUserEntry?.position)}
                        </span>
                        <span className="champ-rating-you-label">You</span>
                      </div>
                      {renderPositionMedal(currentUserEntry?.position)}
                    </div>

                    <div className="champ-rating-cell-user">
                      <Link href="/profile" className="champ-rating-user-link">
                        <div className="champ-rating-avatar">
                          <UserAvatar
                            src={currentUserEntry?.avatar}
                            alt={youDisplayName}
                            className="size-full rounded-[12px] object-cover"
                          />
                        </div>
                        <span className="champ-rating-name">{youDisplayName}</span>
                      </Link>
                    </div>

                    <span className="champ-rating-cell-score">
                      {currentUserEntry
                        ? formatCompetitionScoreValue(currentUserEntry.score, scoringMode)
                        : '—'}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {!isLoading && canToggleFullTable && (
          <button
            type="button"
            className="champ-rating-full-table-btn"
            onClick={handleFullTableClick}
          >
            {showFullTable ? 'Hide' : 'Full table'}
          </button>
        )}
      </div>

      <style jsx>{`
        .champ-rating {
          position: relative;
          width: 100%;
          background-color: transparent;
          padding: 0 0 24px;
        }

        .champ-rating-inner {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          box-sizing: border-box;
        }

        .champ-rating-full-table-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-top: 16px;
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.12);
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          transition: opacity 0.2s ease;
        }

        .champ-rating-full-table-btn:hover {
          opacity: 0.88;
        }

        .champ-rating-table {
          display: flex;
          flex-direction: column;
          width: 100%;
        }

        .champ-rating-header {
          display: grid;
          grid-template-columns: minmax(72px, 200px) minmax(0, 1fr) minmax(64px, 100px);
          column-gap: 12px;
          padding: 0 16px;
          margin-bottom: 8px;
        }

        .champ-rating-header-col {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: -0.224px;
          text-transform: uppercase;
        }

        .champ-rating-col-score {
          text-align: right;
        }

        .champ-rating-rows {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .champ-rating-loading {
          padding: 32px 0;
          text-align: center;
          color: rgba(255, 255, 255, 0.56);
          font-size: 16px;
        }

        /* :global — строки вынесены в дочерние компоненты, scoped-jsx иначе не применяется */
        .champ-rating :global(.champ-rating-row) {
          display: grid;
          grid-template-columns: minmax(72px, 200px) minmax(0, 1fr) minmax(64px, 100px);
          column-gap: 12px;
          align-items: center;
          min-height: 56px;
          padding: 8px 16px;
          background: rgba(0, 0, 0, 0.56);
          border-radius: 8px;
        }

        .champ-rating :global(.champ-rating-cell-pos) {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
        }

        .champ-rating :global(.champ-rating-pos-num) {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.32px;
        }

        .champ-rating :global(.champ-rating-you-label) {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.32px;
        }

        .champ-rating :global(.champ-rating-row-you .champ-rating-cell-pos) {
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
        }

        .champ-rating :global(.champ-rating-row-you .champ-rating-cell-pos-top) {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 40px;
        }

        .champ-rating :global(.champ-rating-medal) {
          width: 12px;
          height: 5px;
          border-radius: 8px;
          align-self: flex-start;
        }

        .champ-rating :global(.champ-rating-cell-user) {
          display: flex;
          align-items: center;
          min-width: 0;
        }

        .champ-rating :global(.champ-rating-user-link) {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          min-width: 0;
        }

        .champ-rating :global(.champ-rating-avatar-empty) {
          width: 36px;
          height: 36px;
          min-width: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background-color: rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.4);
        }

        .champ-rating :global(.champ-rating-avatar-icon) {
          color: rgba(255, 255, 255, 0.6);
        }

        .champ-rating :global(.champ-rating-name) {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 22px;
          letter-spacing: -0.252px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .champ-rating :global(.champ-rating-name-empty) {
          color: rgba(255, 255, 255, 0.56);
        }

        .champ-rating :global(.champ-rating-cell-score) {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 22px;
          letter-spacing: -0.252px;
          text-align: right;
          white-space: nowrap;
        }

        .champ-rating :global(.champ-rating-avatar) {
          width: 36px;
          height: 36px;
          min-width: 36px;
          border-radius: 10px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .champ-rating :global(.champ-rating-avatar-img) {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .champ-rating :global(.champ-rating-avatar-letter) {
          color: #fff;
          font-size: 16px;
          font-weight: 500;
        }

        @media (min-width: 768px) {
          .champ-rating-header,
          .champ-rating :global(.champ-rating-row) {
            grid-template-columns: ${POSITION_COL_WIDTH_PX}px minmax(0, 1fr) 100px;
            column-gap: 0;
            padding-left: 24px;
            padding-right: 24px;
          }
        }

        @media (max-width: 767px) {
          .champ-rating-header,
          .champ-rating :global(.champ-rating-row) {
            grid-template-columns: 48px minmax(0, 1fr) 72px;
            column-gap: 8px;
            padding-left: 12px;
            padding-right: 12px;
            min-height: 48px;
            padding-top: 10px;
            padding-bottom: 10px;
          }

          .champ-rating :global(.champ-rating-avatar),
          .champ-rating :global(.champ-rating-avatar-empty) {
            display: none !important;
          }

          .champ-rating :global(.champ-rating-pos-num),
          .champ-rating :global(.champ-rating-you-label) {
            font-size: 18px;
            line-height: 22px;
          }

          .champ-rating :global(.champ-rating-name) {
            font-size: 15px;
            line-height: 22px;
          }

          .champ-rating :global(.champ-rating-cell-score) {
            font-size: 15px;
            line-height: 22px;
          }
        }
      `}</style>
    </section>
  )
}

