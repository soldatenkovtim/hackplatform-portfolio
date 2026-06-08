'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { truncateMobileRatingNickname } from '@/shared/lib/mobile-rating-nickname'
import {
  formatPinnedLeaderboardPosition,
  shouldShowPinnedLeaderboardRow,
} from '@/shared/lib/leaderboard-pinned-row'
import { UserAvatar } from '@/shared/ui'
import { useSession } from 'next-auth/react'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })
const PREVIEW_ROW_COUNT = 5

interface ProductItem {
  slug: string
  name: string
}

type PeriodFilter = 'month' | 'all'

interface LeaderboardEntry {
  id: string
  position: number
  name: string
  username: string | null
  avatar?: string | null
  score: number
}

export function BugBountyLandingRating() {
  const { data: session } = useSession()
  const [products, setProducts] = useState<ProductItem[]>([])
  const [productFilter, setProductFilter] = useState<string>('')
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [users, setUsers] = useState<LeaderboardEntry[]>([])
  const [currentUser, setCurrentUser] = useState<LeaderboardEntry | null>(null)
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showFullTable, setShowFullTable] = useState(false)

  useEffect(() => {
    fetch('/api/bug-bounty/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products?.length) {
          setProducts(data.products)
          setProductFilter(data.products[0].slug)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    const loadLeaderboard = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams({
          period: periodFilter === 'all' ? 'all_time' : 'month',
          search: searchQuery,
        })
        if (productFilter) params.set('productSlug', productFilter)
        const response = await fetch(`/api/bug-bounty/landing-leaderboard?${params}`)
        if (!response.ok) throw new Error('leaderboard fetch failed')
        const data = (await response.json()) as {
          entries: LeaderboardEntry[]
          currentUser: LeaderboardEntry | null
        }
        if (cancelled) return
        setUsers(data.entries ?? [])
        setCurrentUser(data.currentUser ?? null)
      } catch (error) {
        console.error('Error loading bug bounty leaderboard:', error)
        if (!cancelled) {
          setUsers([])
          setCurrentUser(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void loadLeaderboard()
    return () => {
      cancelled = true
    }
  }, [productFilter, periodFilter, searchQuery])

  useEffect(() => {
    setShowFullTable(false)
  }, [productFilter, periodFilter, searchQuery])

  useEffect(() => {
    if (!session?.user) {
      setProfileAvatar(null)
      return
    }
    fetch('/api/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setProfileAvatar(data?.avatar ?? null))
      .catch(() => setProfileAvatar(null))
  }, [session?.user])

  const sessionUserAvatar =
    currentUser?.avatar ?? profileAvatar ?? (session?.user as { image?: string | null })?.image ?? null

  const formatScore = (score: number) => String(score)
  const renderTopIndicator = (position?: number) => {
    if (position === 1) return <div className="desk-rating-indicator desk-rating-indicator--gold" />
    if (position === 2) return <div className="desk-rating-indicator desk-rating-indicator--silver" />
    if (position === 3) return <div className="desk-rating-indicator desk-rating-indicator--bronze" />
    return null
  }

  const renderParticipant = (user: LeaderboardEntry, prefix: string) => {
    const showAvatar = prefix === 'desk-rating'
    const inner = (
      <>
        {showAvatar ? (
          <div className={`${prefix}-avatar`}>
            <UserAvatar src={user.avatar} alt={user.name} />
          </div>
        ) : null}
        <span className={`${prefix}-name`}>
          {prefix === 'mob-rating' ? truncateMobileRatingNickname(user.name) : user.name}
        </span>
      </>
    )

    if (user.username) {
      return (
        <Link href={`/id/${user.username}`} className={`${prefix}-participant-link`}>
          {inner}
        </Link>
      )
    }

    return <div className={`${prefix}-participant-link ${prefix}-participant-link--static`}>{inner}</div>
  }

  /* ===== DESKTOP state ===== */
  const deskPreviewUsers = users.slice(0, PREVIEW_ROW_COUNT)
  const deskVisibleUsers = showFullTable ? users : deskPreviewUsers
  const deskPositions = deskVisibleUsers.map((_, i) => i + 1)
  const deskLoadingPositions = Array.from({ length: PREVIEW_ROW_COUNT }, (_, i) => i + 1)
  const canToggleFullTable = users.length > PREVIEW_ROW_COUNT

  const deskPreviewWithYouFlag = deskPreviewUsers.map((user) => ({
    isCurrentUser: Boolean(currentUser && user.id === currentUser.id),
  }))
  const deskShowYouRow =
    !showFullTable &&
    shouldShowPinnedLeaderboardRow(Boolean(session?.user), deskPreviewWithYouFlag)

  /* ===== MOBILE state ===== */
  const mobPreviewUsers = users.slice(0, 5)
  const mobDisplayedUsers = showFullTable ? users : mobPreviewUsers
  const mobPositions = mobDisplayedUsers.map((_, i) => i + 1)
  const mobLoadingPositions = [1, 2, 3, 4, 5]

  const mobPreviewWithYouFlag = mobPreviewUsers.map((user) => ({
    isCurrentUser: Boolean(currentUser && user.id === currentUser.id),
  }))
  const mobShowYouRow =
    !showFullTable &&
    shouldShowPinnedLeaderboardRow(Boolean(session?.user), mobPreviewWithYouFlag)

  const youDisplayName =
    currentUser?.name?.trim() || session?.user?.name?.trim() || 'Вы'

  return (
    <>
      {/* ===== MOBILE (<768px) ===== */}
      <section id="bug-bounty-rating" className={`mob-rating ${interTight.className}`}>
        <div className="mob-rating-gradient" aria-hidden />

        <h2 className="mob-rating-title">Рейтинг охотников за багами</h2>

        <div className="mob-rating-products">
          {products.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setProductFilter(p.slug)}
              className={`mob-rating-product-btn ${productFilter === p.slug ? 'active' : ''}`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="mob-rating-content">
          <div className="mob-rating-table-header">
            <span className="mob-th-position">Позиция</span>
            <span className="mob-th-participant">Участник</span>
            <span className="mob-th-score">Очки</span>
          </div>

          <div className="mob-rating-table-body">
            {loading
              ? mobLoadingPositions.map((pos) => (
                  <div key={pos} className="mob-rating-row mob-rating-row--loading">
                    <div className="mob-rating-cell-position">
                      <span className="mob-rating-position-num">{pos}</span>
                    </div>
                    <div className="mob-rating-cell-participant">
                      <div className="mob-rating-empty-participant">
                        <span className="mob-rating-empty-name mob-rating-loading-bar" />
                      </div>
                    </div>
                    <div className="mob-rating-cell-score">—</div>
                  </div>
                ))
              : mobPositions.map((pos) => {
                  const user = mobDisplayedUsers[pos - 1]
                  const isCurrent = Boolean(currentUser && user && user.id === currentUser.id)
                  return (
                    <div
                      key={`${user.id}-${user.position}`}
                      className={`mob-rating-row${isCurrent ? ' mob-rating-row--current' : ''}`}
                    >
                      <div
                        className={`mob-rating-cell-position${isCurrent ? ' mob-rating-cell-position--badge' : ''}`}
                      >
                        <span className="mob-rating-position-num">{user?.position ?? pos}</span>
                        {isCurrent && <span className="mob-rating-you-badge">Вы</span>}
                      </div>
                      <div className="mob-rating-cell-participant">
                        {user ? (
                          renderParticipant(user, 'mob-rating')
                        ) : null}
                      </div>
                      <div className="mob-rating-cell-score">{formatScore(user.score)}</div>
                    </div>
                  )
                })}

            {!loading && mobShowYouRow ? (
              <div className="mob-rating-row mob-rating-row--current">
                <div className="mob-rating-cell-position mob-rating-cell-position--badge">
                  <span className="mob-rating-position-num">
                    {formatPinnedLeaderboardPosition(currentUser?.position)}
                  </span>
                  <span className="mob-rating-you-badge">Вы</span>
                </div>
                <div className="mob-rating-cell-participant">
                  {currentUser ? (
                    renderParticipant(currentUser, 'mob-rating')
                  ) : (
                    <div className="mob-rating-participant-link mob-rating-participant-link--static">
                      <span className="mob-rating-name">{truncateMobileRatingNickname(youDisplayName)}</span>
                    </div>
                  )}
                </div>
                <div className="mob-rating-cell-score">
                  {currentUser ? formatScore(currentUser.score) : '—'}
                </div>
              </div>
            ) : null}
          </div>

          {!loading && canToggleFullTable ? (
            <button
              type="button"
              className="mob-rating-full-btn"
              onClick={() => setShowFullTable((v) => !v)}
            >
              {showFullTable ? 'Скрыть' : 'Вся таблица'}
            </button>
          ) : null}
        </div>

        <style jsx>{`
          .mob-rating {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 24px;
            padding: 50px 20px 60px;
            background: #000;
            position: relative;
            overflow: hidden;
            scroll-margin-top: 80px;
          }

          @media (min-width: 768px) {
            .mob-rating {
              display: none;
            }
          }

          .mob-rating-gradient {
            position: absolute;
            top: -30%;
            left: -50%;
            right: -50%;
            height: 180%;
            background: radial-gradient(ellipse at center, rgba(128, 31, 219, 0.3) 0%, transparent 70%);
            opacity: 0.6;
            pointer-events: none;
            z-index: 0;
          }

          .mob-rating-products {
            display: flex;
            gap: 8px;
            width: 100%;
            max-width: 376px;
            position: relative;
            z-index: 1;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }

          .mob-rating-products::-webkit-scrollbar {
            display: none;
          }

          .mob-rating-product-btn {
            flex: 1;
            min-width: 0;
            padding: 10px 12px;
            background: #151519;
            border: none;
            border-radius: 8px;
            color: #fff;
            font-family: inherit;
            font-size: 16px;
            font-weight: 400;
            cursor: pointer;
            text-align: center;
            white-space: nowrap;
          }

          .mob-rating-product-btn.active {
            background: #fff;
            color: #1a1a1f;
            font-weight: 500;
          }

          .mob-rating-title {
            color: #fff;
            font-size: 30px;
            font-weight: 400;
            line-height: 1.1;
            letter-spacing: -0.6px;
            text-align: center;
            margin: 0;
            position: relative;
            z-index: 1;
            max-width: 336px;
          }

          .mob-rating-content {
            display: flex;
            flex-direction: column;
            gap: 0;
            width: 100%;
            max-width: 376px;
            position: relative;
            z-index: 1;
          }

          .mob-rating-full-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            align-self: center;
            margin-top: 16px;
            padding: 16px 32px;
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
          }

          .mob-rating-full-btn:active {
            background: #383840;
          }

          .mob-rating-table-header {
            display: grid;
            grid-template-columns: 50px 1fr 50px;
            padding: 0 10px;
            margin-bottom: 12px;
          }

          .mob-rating-table-header span {
            color: rgba(255, 255, 255, 0.56);
            font-family: 'Inter', sans-serif;
            font-size: 10px;
            font-weight: 500;
            line-height: 28px;
            letter-spacing: -0.16px;
            text-transform: uppercase;
          }

          .mob-th-participant {
            text-align: center;
          }

          .mob-th-score {
            text-align: right;
          }

          .mob-rating-table-body {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .mob-rating-row {
            display: grid;
            grid-template-columns: 50px 1fr 50px;
            align-items: center;
            padding: 10px 10px;
            min-height: 48px;
            background: rgba(0, 0, 0, 0.56);
            border-radius: 8px;
          }

          .mob-rating-row--loading .mob-rating-loading-bar {
            display: block;
            width: 80px;
            height: 14px;
            border-radius: 4px;
            background: rgba(255, 255, 255, 0.08);
            animation: mobPulse 1.2s ease-in-out infinite;
          }

          @keyframes mobPulse {
            0%, 100% { opacity: 0.5; }
            50% { opacity: 1; }
          }

          .mob-rating-cell-position {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 4px;
          }

          .mob-rating-cell-position--badge {
            flex-direction: row;
            align-items: center;
            gap: 8px;
          }

          .mob-rating-position-num {
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 15px;
            font-weight: 400;
            line-height: 22px;
            letter-spacing: -0.09px;
          }

          .mob-rating-you-badge {
            color: rgba(255, 255, 255, 0.56);
            font-family: 'Inter', sans-serif;
            font-size: 13px;
            font-weight: 400;
          }

          .mob-rating-cell-participant {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            padding-left: calc(50% - 28px);
            min-width: 0;
          }

          .mob-rating-participant-link {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            gap: 8px;
            text-decoration: none;
            min-width: 0;
          }

          .mob-rating-participant-link--static {
            cursor: default;
          }

          .mob-rating-avatar {
            display: none;
          }

          .mob-rating-name {
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 15px;
            font-weight: 400;
            line-height: 22px;
            letter-spacing: -0.09px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            min-width: 0;
          }

          .mob-rating-empty-participant {
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .mob-rating-empty-name {
            color: rgba(255, 255, 255, 0.56);
            font-family: 'Inter', sans-serif;
            font-size: 15px;
            font-weight: 400;
            line-height: 22px;
            letter-spacing: -0.09px;
          }

          .mob-rating-cell-score {
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 15px;
            font-weight: 400;
            line-height: 22px;
            letter-spacing: -0.09px;
            text-align: right;
          }
        `}</style>
      </section>

      {/* ===== DESKTOP (>=768px) ===== */}
      <section className={`desk-rating ${interTight.className}`}>
        <div className="desk-rating-gradient" aria-hidden />

        <h2 className="desk-rating-title">Рейтинг охотников за багами</h2>

        <div className="desk-rating-content">
          <div className="desk-rating-filters">
            <div className="desk-rating-search">
              <Search size={24} />
              <input
                type="text"
                placeholder="Search по участнику"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="desk-rating-period">
              <button
                type="button"
                onClick={() => setPeriodFilter('month')}
                className={`desk-rating-period-btn ${periodFilter === 'month' ? 'active' : ''}`}
              >
                За месяц
              </button>
              <button
                type="button"
                onClick={() => setPeriodFilter('all')}
                className={`desk-rating-period-btn ${periodFilter === 'all' ? 'active' : ''}`}
              >
                За все время
              </button>
            </div>
          </div>

          <div className="desk-rating-categories">
            {products.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={(e) => {
                  setProductFilter(p.slug)
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
                }}
                className={`desk-rating-category-btn ${productFilter === p.slug ? 'active' : ''}`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="desk-rating-table-header">
            <span className="desk-th-position">Позиция</span>
            <span className="desk-th-participant">Участник</span>
            <span className="desk-th-score">Очки</span>
          </div>

          <div className="desk-rating-table-body">
            {loading
              ? deskLoadingPositions.map((pos) => (
                  <div key={pos} className="desk-rating-row desk-rating-row--loading">
                    <div className="desk-rating-cell-position">
                      <span className="desk-rating-position-num">{pos}</span>
                    </div>
                    <div className="desk-rating-cell-participant">
                      <div className="desk-rating-empty-participant">
                        <div className="desk-rating-empty-avatar" />
                        <span className="desk-rating-empty-name desk-rating-loading-bar" />
                      </div>
                    </div>
                    <div className="desk-rating-cell-score">—</div>
                  </div>
                ))
              : deskPositions.map((pos) => {
                  const user = deskVisibleUsers[pos - 1]
                  const isCurrent = Boolean(currentUser && user && user.id === currentUser.id)
                  const indicator = renderTopIndicator(user?.position ?? pos)
                  return (
                    <div
                      key={`${user.id}-${user.position}`}
                      className={`desk-rating-row${isCurrent ? ' desk-rating-row--current' : ''}`}
                    >
                      <div className="desk-rating-cell-position">
                        <div className="desk-rating-position-main">
                          <div className="desk-rating-position-stack">
                            <span className="desk-rating-position-num">{user.position ?? pos}</span>
                            {indicator}
                          </div>
                          {isCurrent ? <span className="desk-rating-you-badge">Вы</span> : null}
                        </div>
                      </div>
                      <div className="desk-rating-cell-participant">
                        {renderParticipant(user, 'desk-rating')}
                      </div>
                      <div className="desk-rating-cell-score">{formatScore(user.score)}</div>
                    </div>
                  )
                })}

            {!loading && deskShowYouRow ? (
              <div className="desk-rating-row desk-rating-row--current">
                <div className="desk-rating-cell-position">
                  <div className="desk-rating-position-main">
                    <div className="desk-rating-position-stack">
                      <span className="desk-rating-position-num">
                        {formatPinnedLeaderboardPosition(currentUser?.position)}
                      </span>
                      {renderTopIndicator(currentUser?.position)}
                    </div>
                    <span className="desk-rating-you-badge">Вы</span>
                  </div>
                </div>
                <div className="desk-rating-cell-participant">
                  {currentUser ? (
                    renderParticipant(currentUser, 'desk-rating')
                  ) : (
                    <div className="desk-rating-participant-link desk-rating-participant-link--static">
                      <div className="desk-rating-avatar">
                        <UserAvatar src={sessionUserAvatar} alt={youDisplayName} />
                      </div>
                      <span className="desk-rating-name">{youDisplayName}</span>
                    </div>
                  )}
                </div>
                <div className="desk-rating-cell-score">
                  {currentUser ? formatScore(currentUser.score) : '—'}
                </div>
              </div>
            ) : null}
          </div>

          {canToggleFullTable ? (
            <button type="button" className="desk-rating-full-btn" onClick={() => setShowFullTable((v) => !v)}>
              {showFullTable ? 'Скрыть' : 'Вся таблица'}
            </button>
          ) : null}
        </div>

        <style jsx global>{`
          .desk-rating {
            display: none;
            flex-direction: column;
            align-items: center;
            gap: 40px;
            padding: 40px 40px 60px;
            background: #0d0512;
            position: relative;
            overflow: hidden;
            scroll-margin-top: 80px;
          }

          @media (min-width: 768px) {
            .desk-rating {
              display: flex;
            }
          }

          .desk-rating-gradient {
            position: absolute;
            width: 120%;
            height: 400px;
            left: -55%;
            top: -150px;
            transform: rotate(25deg);
            background: linear-gradient(180deg, #f0e4d8 0%, #ffb27a 15%, #9d465a 35%, #371c40 55%, #141414 85%);
            opacity: 0.6;
            filter: blur(90.315px);
            pointer-events: none;
            z-index: 0;
          }

          .desk-rating-title {
            color: #fff;
            font-size: 52px;
            font-weight: 400;
            line-height: 56px;
            letter-spacing: -1.04px;
            text-align: center;
            margin: 0;
            padding-bottom: 20px;
            position: relative;
            z-index: 1;
          }

          .desk-rating-content {
            display: flex;
            flex-direction: column;
            gap: 24px;
            width: 100%;
            max-width: 1130px;
            position: relative;
            z-index: 1;
          }

          .desk-rating-filters {
            display: flex;
            gap: 16px;
            align-items: center;
          }

          .desk-rating-search {
            flex: 1;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 8px 12px 8px 16px;
            background: #151519;
            border-radius: 8px;
            height: 56px;
            color: #6f6f7c;
          }

          .desk-rating-search input {
            flex: 1;
            padding: 8px 0;
            background: transparent;
            border: none;
            color: #fff;
            font-family: inherit;
            font-size: 16px;
            line-height: 24px;
            outline: none;
          }

          .desk-rating-search input::placeholder {
            color: #6f6f7c;
          }

          .desk-rating-period {
            display: flex;
            padding: 4px;
            background: #151519;
            border-radius: 8px;
            height: 56px;
            flex-shrink: 0;
          }

          .desk-rating-period-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 12px 20px;
            background: transparent;
            border: none;
            border-radius: 8px;
            color: #fff;
            font-family: inherit;
            font-size: 16px;
            font-weight: 500;
            cursor: pointer;
            white-space: nowrap;
          }

          .desk-rating-period-btn.active {
            background: #fff;
            color: #1a1a1f;
          }

          .desk-rating-categories {
            display: flex;
            gap: 12px;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            padding-bottom: 4px;
          }

          .desk-rating-categories::-webkit-scrollbar {
            display: none;
          }

          .desk-rating-category-btn {
            flex: 1;
            padding: 10px 12px;
            background: #151519;
            border: none;
            border-radius: 8px;
            color: #fff;
            font-family: inherit;
            font-size: 16px;
            cursor: pointer;
            text-align: center;
            white-space: nowrap;
          }

          .desk-rating-category-btn.active {
            background: #fff;
            color: #1a1a1f;
            font-weight: 500;
          }

          .desk-rating-table-header {
            display: grid;
            grid-template-columns: 260px 1fr 100px;
            padding: 0 24px;
            margin-top: 30px;
            margin-bottom: 10px;
          }

          .desk-rating-table-header span {
            color: rgba(255, 255, 255, 0.56);
            font-family: inherit;
            font-size: 14px;
            font-weight: 500;
            line-height: 28px;
            text-transform: uppercase;
          }

          .desk-th-score {
            text-align: right;
          }

          .desk-rating-table-body {
            display: flex;
            flex-direction: column;
            gap: 24px;
          }

          .desk-rating-row {
            display: grid;
            grid-template-columns: 260px 1fr 100px;
            align-items: center;
            padding: 10px 24px;
            min-height: 61px;
            background: rgba(0, 0, 0, 0.56);
            border-radius: 8px;
          }

          .desk-rating-row--loading .desk-rating-loading-bar {
            display: block;
            width: 120px;
            height: 16px;
            border-radius: 4px;
            background: rgba(255, 255, 255, 0.08);
            animation: deskPulse 1.2s ease-in-out infinite;
          }

          @keyframes deskPulse {
            0%, 100% { opacity: 0.5; }
            50% { opacity: 1; }
          }

          .desk-rating-cell-position {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 4px;
          }

          .desk-rating-cell-position--badge {
            flex-direction: row;
            align-items: center;
            gap: 40px;
          }

          .desk-rating-position-main {
            display: flex;
            align-items: flex-start;
            gap: 40px;
          }

          .desk-rating-position-stack {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
          }

          .desk-rating-position-num {
            color: #fff;
            font-size: 24px;
            font-weight: 500;
            line-height: 28px;
          }

          .desk-rating-indicator {
            width: 12px;
            height: 5px;
            border-radius: 8px;
          }

          .desk-rating-indicator--gold {
            background: #ffd900;
          }
          .desk-rating-indicator--silver {
            background: #a1a1a1;
          }
          .desk-rating-indicator--bronze {
            background: #bc6d00;
          }

          .desk-rating-you-badge {
            color: rgba(255, 255, 255, 0.56);
            font-size: 24px;
            font-weight: 500;
          }

          .desk-rating-cell-participant {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            min-width: 0;
          }

          .desk-rating-participant-link {
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: flex-start;
            gap: 16px;
            text-decoration: none;
            min-width: 0;
            max-width: 100%;
            width: fit-content;
          }

          .desk-rating-participant-link--static {
            cursor: default;
          }

          .desk-rating-participant-link:hover {
            opacity: 0.8;
          }

          .desk-rating-participant-link--static:hover {
            opacity: 1;
          }

          .desk-rating-avatar {
            width: 40px;
            height: 40px;
            min-width: 40px;
            max-width: 40px;
            aspect-ratio: 1;
            border-radius: 12px;
            overflow: hidden;
            flex-shrink: 0;
            display: block;
          }

          .desk-rating-avatar > img,
          .desk-rating-avatar > span {
            width: 40px !important;
            height: 40px !important;
            max-width: 40px !important;
            min-width: 40px !important;
            min-height: 40px !important;
            max-height: 40px !important;
            display: flex;
            align-items: center;
            justify-content: center;
            object-fit: cover;
            flex-shrink: 0;
            aspect-ratio: 1;
          }

          .desk-rating-name {
            color: #fff;
            font-size: 20px;
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            min-width: 0;
          }

          .desk-rating-empty-participant {
            display: flex;
            align-items: center;
            gap: 16px;
          }

          .desk-rating-empty-avatar {
            width: 40px;
            height: 40px;
            border-radius: 12px;
            background: rgba(255, 255, 255, 0.1);
            display: flex;
            align-items: center;
            justify-content: center;
            color: rgba(255, 255, 255, 0.4);
          }

          .desk-rating-empty-name {
            color: rgba(255, 255, 255, 0.56);
            font-size: 20px;
            font-weight: 500;
          }

          .desk-rating-cell-score {
            color: #fff;
            font-size: 20px;
            font-weight: 500;
            text-align: right;
          }

          .desk-rating-full-btn {
            display: inline-flex;
            padding: 16px 32px;
            align-items: center;
            justify-content: center;
            align-self: center;
            background: #151519;
            border: none;
            border-radius: 8px;
            color: #fff;
            font-family: 'Inter', sans-serif;
            font-size: 17px;
            font-weight: 600;
            line-height: 24px;
            letter-spacing: -0.204px;
            cursor: pointer;
            margin-top: 16px;
          }

          .desk-rating-full-btn:hover {
            background: #1c1c22;
          }

          @media (min-width: 1200px) {
            .desk-rating {
              padding: 40px 155px 60px;
            }
          }
        `}</style>
      </section>
    </>
  )
}
