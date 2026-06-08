'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search, UserPlus } from 'lucide-react'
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

interface CategoryItem {
  id: string
  label: string
}

type PeriodFilter = 'month' | 'all'

interface LeaderboardUser {
  id: string
  position: number | null
  name: string
  username: string
  avatar?: string
  score: number
  title?: string
  isCurrentUser?: boolean
}

export function CompetitionsStatistics() {
  const { data: session } = useSession()
  const router = useRouter()
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [categoryFilter, setCategoryFilter] = useState<string>('global')
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [users, setUsers] = useState<LeaderboardUser[]>([])
  const [currentUser, setCurrentUser] = useState<LeaderboardUser | null>(null)
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showFullTable, setShowFullTable] = useState(false)

  useEffect(() => {
    fetch('/api/rating/categories')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.categories?.length) {
          const cats = data.categories.map((c: { id: string; label: string }) => ({ id: c.id, label: c.label }))
          setCategories(cats)
          setCategoryFilter(cats[0].id)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams({
          category: categoryFilter,
          period: periodFilter === 'all' ? 'all_time' : 'month',
          search: searchQuery,
        })
        const response = await fetch(`/api/profile/leaderboard?${params}`)
        if (response.ok) {
          const data = await response.json()
          const entries = (data.entries || []).map((entry: any) => ({
            ...entry,
            username: entry.id,
          }))
          setUsers(entries)
          if (data.currentUser) {
            setCurrentUser({
              ...data.currentUser,
              username: data.currentUser.id,
            })
          } else {
            setCurrentUser(null)
          }
        }
      } catch (error) {
        console.error('Error loading leaderboard:', error)
      } finally {
        setLoading(false)
      }
    }
    loadLeaderboard()
  }, [categoryFilter, periodFilter, searchQuery])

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

  const currentUserAvatar =
    currentUser?.avatar ?? profileAvatar ?? (session?.user as { image?: string | null })?.image ?? null

  const handleFullTableClick = () => {
    if (session) {
      setShowFullTable(!showFullTable)
    } else {
      router.push(`/auth?callbackUrl=${encodeURIComponent('/competitions')}`)
    }
  }

  const previewUsers = users.slice(0, PREVIEW_ROW_COUNT)
  const visibleUsers = showFullTable ? users : previewUsers
  const positions = visibleUsers.map((_, i) => i + 1)
  const canToggleFullTable = users.length > PREVIEW_ROW_COUNT

  const showYouRow =
    !showFullTable && shouldShowPinnedLeaderboardRow(Boolean(session?.user), previewUsers)
  const youDisplayName =
    currentUser?.name?.trim() || session?.user?.name?.trim() || 'Вы'
  const renderTopIndicator = (position?: number | null) => {
    if (position === 1) return <div className="indicator gold" />
    if (position === 2) return <div className="indicator silver" />
    if (position === 3) return <div className="indicator bronze" />
    return null
  }

  return (
    <section id="rating" className={`statistics-section ${interTight.className}`}>
      {/* Decorative gradient spot */}
      <div className="rating-gradient-spot" />
      
      <h2 className="title">Рейтинг</h2>

      <div className="content">
        <div className="filters-row">
          <div className="search-wrapper">
            <Search size={24} />
            <input
              type="text"
              placeholder="Search по названию"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <button type="button" className="filter-btn" aria-label="Filterы">
            <img src="/icons/filter-sort.svg" alt="" />
          </button>
          
          <div className="period-control">
            <button
              onClick={() => setPeriodFilter('month')}
              className={`period-btn ${periodFilter === 'month' ? 'active' : ''}`}
              type="button"
            >
              За месяц
            </button>
            <button
              onClick={() => setPeriodFilter('all')}
              className={`period-btn ${periodFilter === 'all' ? 'active' : ''}`}
              type="button"
            >
              За все время
            </button>
          </div>
        </div>

        <div className="categories-row">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={(e) => {
                setCategoryFilter(cat.id)
                e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
              }}
              className={`category-btn ${categoryFilter === cat.id ? 'active' : ''}`}
              type="button"
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="table-header">
          <span className="th-position">Позиция</span>
          <span className="th-participant">Участник</span>
          <span className="th-score">Очки</span>
        </div>

        <div className="table-body">
          {positions.map((pos) => {
            const user = visibleUsers[pos - 1]
            return (
              <div key={pos} className="row">
                <div className="cell-position">
                  <span className="position-num">{user?.position || pos}</span>
                  {renderTopIndicator(user?.position ?? pos)}
                </div>
                <div className="cell-participant">
                  {user ? (
                    <Link href={`/id/${user.username}`} className="participant-link">
                      <div className="avatar">
                        <UserAvatar src={user.avatar} alt={user.name} />
                      </div>
                      <span className="name">
                        <span className="name-full">{user.name}</span>
                        <span className="name-mobile">{truncateMobileRatingNickname(user.name)}</span>
                      </span>
                    </Link>
                  ) : (
                    <div className="empty-participant">
                      <div className="empty-avatar">
                        <UserPlus size={20} />
                      </div>
                      <span className="empty-name">Место свободно</span>
                    </div>
                  )}
                </div>
                <div className="cell-score">{user ? user.score.toFixed(4) : '—'}</div>
              </div>
            )
          })}
          
          {showYouRow && (
            <div className="row current-user">
              <div className="cell-position">
                <div className="position-main">
                  <div className="position-stack">
                    <span className="position-num">
                      {formatPinnedLeaderboardPosition(currentUser?.position)}
                    </span>
                    {renderTopIndicator(currentUser?.position)}
                  </div>
                  <span className="you-badge">Вы</span>
                </div>
              </div>
              <div className="cell-participant" style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
                <Link href="/profile" className="participant-link" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px', flexWrap: 'nowrap' }}>
                  <div className="avatar" style={{ flexShrink: 0, minWidth: '40px' }}>
                    <UserAvatar src={currentUserAvatar} alt={youDisplayName} />
                  </div>
                  <span className="name" style={{ whiteSpace: 'nowrap' }}>
                    <span className="name-full">{youDisplayName}</span>
                    <span className="name-mobile">{truncateMobileRatingNickname(youDisplayName)}</span>
                  </span>
                </Link>
              </div>
              <div className="cell-score">
                {currentUser && currentUser.score > 0 ? currentUser.score.toFixed(4) : '—'}
              </div>
            </div>
          )}
        </div>

        {canToggleFullTable ? (
          <button 
            type="button" 
            className="full-table-btn"
            onClick={handleFullTableClick}
          >
            {showFullTable ? 'Скрыть' : 'Вся таблица'}
          </button>
        ) : null}
      </div>

      <style jsx>{`
        .statistics-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
          padding: 40px 40px 60px;
          background: #0d0512;
          position: relative;
          overflow: hidden;
          scroll-margin-top: 80px;
        }
        
        .rating-gradient-spot {
          position: absolute;
          width: 120%;
          height: 400px;
          left: -55%;
          top: -150px;
          transform: rotate(25deg);
          background: linear-gradient(180deg, #F0E4D8 0%, #FFB27A 15%, #9D465A 35%, #371C40 55%, #141414 85%);
          opacity: 0.6;
          filter: blur(90.315px);
          pointer-events: none;
          z-index: 0;
        }

        .title {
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

        .content {
          display: flex;
          flex-direction: column;
          gap: 24px;
          width: 100%;
          max-width: 1130px;
          position: relative;
          z-index: 1;
        }

        .filters-row {
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .search-wrapper {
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

        .search-wrapper input {
          flex: 1;
          padding: 8px 0;
          background: transparent;
          border: none;
          color: #FFF;
          font-family: inherit;
          font-size: 16px;
          line-height: 24px;
          outline: none;
        }

        .search-wrapper input::placeholder {
          color: #6f6f7c;
        }

        .filter-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          background: #151519;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          flex-shrink: 0;
        }

        .filter-btn:hover {
          background: #1f1f24;
        }

        .filter-btn img {
          display: block;
          width: 24px;
          height: 24px;
          min-width: 24px;
          min-height: 24px;
          max-width: 24px;
          max-height: 24px;
          object-fit: contain;
          opacity: 0.72;
          flex-shrink: 0;
        }

        .period-control {
          display: flex;
          padding: 4px;
          background: #151519;
          border-radius: 8px;
          height: 56px;
          flex-shrink: 0;
        }

        .period-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 20px;
          background: transparent;
          border: none;
          border-radius: 8px;
          color: #FFF;
          font-family: inherit;
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
        }

        .period-btn.active {
          background: #FFF;
          color: #1A1A1F;
        }

        .categories-row {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
          -ms-overflow-style: none;
          padding-bottom: 4px;
        }

        .categories-row::-webkit-scrollbar {
          display: none;
        }

        .category-btn {
          flex: 1;
          padding: 6px 12px;
          background: #151519;
          border: none;
          border-radius: 8px;
          color: #FFF;
          font-family: inherit;
          font-size: 16px;
          cursor: pointer;
          text-align: center;
          white-space: nowrap;
        }

        .category-btn:hover {
          background: #1f1f24;
        }

        .category-btn.active {
          background: #FFF;
          color: #1A1A1F;
          font-weight: 500;
        }

        .table-header {
          display: grid;
          grid-template-columns: 260px 1fr 100px;
          padding: 0 24px;
          margin-top: 30px;
          margin-bottom: 10px;
        }

        .table-header span {
          color: rgba(255, 255, 255, 0.56);
          font-family: inherit;
          font-size: 14px;
          font-weight: 500;
          line-height: 28px;
          text-transform: uppercase;
        }

        .th-position { text-align: left; }
        .th-participant { text-align: left; }
        .th-score { text-align: right; }

        .table-body {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .row {
          display: grid;
          grid-template-columns: 260px 1fr 100px;
          align-items: center;
          padding: 10px 24px;
          min-height: 61px;
          background: rgba(0, 0, 0, 0.56);
          border-radius: 8px;
        }

        .cell-position {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
        }

        .cell-position.with-badge {
          flex-direction: row;
          align-items: center;
          gap: 40px;
        }

        .position-main {
          display: flex;
          align-items: flex-start;
          gap: 40px;
        }

        .position-stack {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        .position-num {
          color: #FFF;
          font-size: 24px;
          font-weight: 500;
          line-height: 28px;
        }

        .indicator {
          width: 12px;
          height: 5px;
          border-radius: 8px;
        }

        .indicator.gold { background: #ffd900; }
        .indicator.silver { background: #a1a1a1; }
        .indicator.bronze { background: #bc6d00; }

        .you-badge {
          color: rgba(255, 255, 255, 0.56);
          font-size: 24px;
          font-weight: 500;
        }

        .cell-participant {
          display: flex;
          align-items: center;
          min-width: 0;
          overflow: hidden;
        }

        .participant-link {
          display: flex;
          align-items: center;
          gap: 16px;
          text-decoration: none;
          flex-wrap: nowrap;
          min-width: 0;
        }

        .participant-link:hover {
          opacity: 0.8;
        }

        .avatar {
          width: 40px;
          height: 40px;
          min-width: 40px;
          border-radius: 12px;
          overflow: hidden;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .avatar :global(img) {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .name {
          color: #FFF;
          font-size: 20px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          min-width: 0;
        }

        .name-mobile {
          display: none;
        }

        .empty-participant {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .empty-avatar {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255, 255, 255, 0.4);
        }

        .empty-name {
          color: rgba(255, 255, 255, 0.56);
          font-size: 20px;
          font-weight: 500;
        }

        .cell-score {
          color: #FFF;
          font-size: 20px;
          font-weight: 500;
          text-align: right;
        }

        .full-table-btn {
          display: inline-flex;
          padding: 16px 32px;
          align-items: center;
          justify-content: center;
          align-self: center;
          background: #151519;
          border: none;
          border-radius: 8px;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          transition: background-color 0.2s ease;
          margin-top: 16px;
        }

        .full-table-btn:hover {
          background: #1c1c22;
        }

        @media (max-width: 1200px) {
          .statistics-section {
            padding: 40px 24px 60px;
          }
        }

        @media (max-width: 768px) {
          .statistics-section {
            padding: 40px 20px 60px;
          }

          .title {
            font-size: 32px;
            line-height: 36px;
          }

          .filters-row {
            flex-wrap: wrap;
          }

          .search-wrapper {
            flex: 1 1 100%;
            height: 48px;
          }

          .filter-btn {
            width: 48px;
            height: 48px;
          }

          .period-control {
            height: 48px;
            width: 100%;
          }

          .period-btn {
            flex: 1;
            padding: 10px 12px;
            font-size: 14px;
          }

          .category-btn {
            flex: 0 0 auto;
            padding: 10px 16px;
            font-size: 14px;
          }

          .table-header {
            display: none;
          }

          .row {
            grid-template-columns: 50px 1fr 60px;
            padding: 10px 12px;
            min-height: 48px;
            gap: 8px;
          }

          .position-num {
            font-size: 18px;
            line-height: 22px;
          }

          .cell-position.with-badge {
            gap: 12px;
          }

          .you-badge {
            font-size: 14px;
          }

          .cell-participant {
            display: flex;
            flex-direction: row;
            align-items: center;
          }

          .participant-link {
            display: flex;
            flex-direction: row;
            align-items: center;
            flex-wrap: nowrap;
            gap: 10px;
          }

          .avatar,
          .empty-avatar {
            display: none !important;
          }

          .name {
            font-size: 14px;
          }

          .name-full {
            display: none;
          }

          .name-mobile {
            display: inline;
          }

          .empty-name {
            font-size: 14px;
            line-height: 22px;
          }

          .empty-participant {
            gap: 10px;
          }

          .cell-score {
            font-size: 14px;
          }

          .indicator {
            width: 10px;
            height: 4px;
          }
        }

        @media (max-width: 639px) {
          .statistics-section {
            padding: 40px 20px 60px;
          }

          .title {
            text-align: left;
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
          }
        }

        @media (min-width: 1200px) {
          .statistics-section {
            padding: 40px 155px 60px;
          }
        }
      `}</style>
    </section>
  )
}
