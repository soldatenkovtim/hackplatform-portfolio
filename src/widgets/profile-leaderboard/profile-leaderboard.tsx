'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import { Search, Loader2 } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { formatCompetitionScoreValue } from '@/entities/competition'
import {
  formatPinnedLeaderboardPosition,
  shouldShowPinnedLeaderboardRow,
} from '@/shared/lib/leaderboard-pinned-row'
import { UserAvatar } from '@/shared/ui'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { truncateMobileRatingNickname } from '@/shared/lib/mobile-rating-nickname'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const RATING_GLOW = '/competitions/rating-glow.png'
const PREVIEW_ROW_COUNT = 5

interface LeaderboardEntry {
  id: string
  username?: string | null
  position: number
  name: string
  avatar?: string | null
  title?: string
  score: number
  isCurrentUser?: boolean
}

type LeaderboardPeriod = 'month' | 'all_time'

interface ProfileLeaderboardProps {
  /** Вкладка на странице соревнования — без лишних отступов секции */
  embedded?: boolean
  /** Заголовок секции (по умолчанию «Рейтинг») */
  title?: React.ReactNode
  /** Цвет фона секции (по умолчанию #0B0B0B) */
  bgColor?: string
}

interface CategoryItem {
  id: string
  label: string
}

export function ProfileLeaderboard({ embedded = false, title = 'Рейтинг', bgColor = '#0B0B0B' }: ProfileLeaderboardProps) {
  const { data: session } = useSession()
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [categoryFilter, setCategoryFilter] = useState<string>('global')
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [currentUser, setCurrentUser] = useState<LeaderboardEntry | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [period, setPeriod] = useState<LeaderboardPeriod>('all_time')
  const [scoringMode, setScoringMode] = useState<'score' | 'profit_loss'>('score')
  const [search, setSearch] = useState('')
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null)
  const [showFullTable, setShowFullTable] = useState(false)
  const categoriesScrollRef = useRef<HTMLDivElement | null>(null)
  const loopResetTimer = useRef<number | null>(null)
  const [activeCategoryPage, setActiveCategoryPage] = useState(0)

  // Зазор между страницами слайдера (px) — совпадает с gap-3 на контейнере.
  const CATEGORY_PAGE_GAP = 12

  // Мобилка: категории листаются страницами по 2 кнопки (Figma 2554:13745).
  const categoryPages = useMemo(() => {
    const pages: CategoryItem[][] = []
    for (let i = 0; i < categories.length; i += 2) {
      pages.push(categories.slice(i, i + 2))
    }
    return pages
  }, [categories])

  // Для зацикленного свайпа вправо добавляем клон первой страницы в конец.
  const displayCategoryPages = useMemo(
    () => (categoryPages.length > 1 ? [...categoryPages, categoryPages[0]] : categoryPages),
    [categoryPages],
  )

  const handleCategoriesScroll = () => {
    const el = categoriesScrollRef.current
    if (!el || el.clientWidth === 0 || categoryPages.length === 0) return
    const stride = el.clientWidth + CATEGORY_PAGE_GAP
    const idx = Math.round(el.scrollLeft / stride)
    setActiveCategoryPage(idx % categoryPages.length)

    // Долистали до клона первой страницы — после остановки мгновенно прыгаем в начало.
    if (loopResetTimer.current) window.clearTimeout(loopResetTimer.current)
    loopResetTimer.current = window.setTimeout(() => {
      const node = categoriesScrollRef.current
      if (!node || categoryPages.length <= 1) return
      const settledIdx = Math.round(node.scrollLeft / (node.clientWidth + CATEGORY_PAGE_GAP))
      if (settledIdx >= categoryPages.length) {
        node.scrollTo({ left: 0, behavior: 'auto' })
        setActiveCategoryPage(0)
      }
    }, 160)
  }

  useEffect(() => {
    return () => {
      if (loopResetTimer.current) window.clearTimeout(loopResetTimer.current)
    }
  }, [])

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
        setIsLoading(true)
        const params = new URLSearchParams({
          category: categoryFilter,
          period,
          search,
        })
        const response = await fetch(`/api/profile/leaderboard?${params}`)
        if (response.ok) {
          const data = await response.json()
          const apiEntries: LeaderboardEntry[] = data.entries || []
          const pinned: LeaderboardEntry | null = data.currentUser || null
          setEntries(apiEntries)
          setCurrentUser(pinned)
          setScoringMode(data.scoringMode === 'profit_loss' ? 'profit_loss' : 'score')
        }
      } catch (error) {
        console.error('Error loading leaderboard:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadLeaderboard()
  }, [categoryFilter, period, search])

  useEffect(() => {
    setShowFullTable(false)
  }, [categoryFilter, period, search])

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

  const previewEntries = entries.slice(0, PREVIEW_ROW_COUNT)
  const visibleEntries = showFullTable ? entries : previewEntries
  const canToggleFullTable = entries.length > PREVIEW_ROW_COUNT
  const showYouRow =
    !showFullTable && shouldShowPinnedLeaderboardRow(Boolean(session?.user), previewEntries)
  const youDisplayName =
    currentUser?.username?.trim() ||
    (session?.user as { username?: string } | undefined)?.username?.trim() ||
    currentUser?.name?.trim() ||
    session?.user?.name?.trim() ||
    'Вы'
  const scoreColumnLabel = scoringMode === 'profit_loss' ? 'P / L, %' : 'Очки'

  return (
    <section
      id={embedded ? undefined : 'rating'}
      className={
        embedded
          ? 'relative w-full flex flex-col items-center gap-6 sm:gap-10 py-0 px-0 overflow-hidden'
          : 'relative w-screen flex flex-col items-center gap-6 sm:gap-10 pt-[50px] pb-[60px] sm:py-10 sm:pb-[60px] px-5 sm:px-10 overflow-hidden'
      }
      style={{ backgroundColor: embedded ? 'transparent' : bgColor }}
    >
      <img
        src={RATING_GLOW}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-left-top -scale-y-100 sm:scale-y-100"
        style={{ mixBlendMode: 'lighten', opacity: 0.85 }}
        decoding="async"
      />

      <h2
        className={`${interTight.className} relative z-10 text-white text-center m-0 sm:pb-5 text-[30px] sm:text-[52px] leading-[1.1] sm:leading-[56px] tracking-[-0.6px] sm:tracking-[-1.04px] font-normal w-full max-w-[361px] sm:max-w-none`}
      >
        {title}
      </h2>

      <div className="relative z-10 w-full max-w-[376px] sm:max-w-[1130px] flex flex-col gap-4">
        <div className="hidden sm:flex gap-4 items-center">
          <div
            className="flex-1 min-w-0 flex items-center gap-2 h-[56px] rounded-[8px] pl-4 pr-3 overflow-hidden"
            style={{ backgroundColor: '#151519' }}
          >
            <Search className="w-6 h-6 shrink-0 text-[#6f6f7c]" />
            <input
              type="text"
              placeholder="Search по названию"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-0 bg-transparent text-[16px] font-normal leading-6 tracking-[-0.128px] text-white placeholder:text-[#6f6f7c] outline-none border-none"
            />
          </div>
        </div>

        {/* Categories — desktop: один ряд */}
        {categories.length > 0 && (
          <div className="hidden sm:flex gap-3 overflow-x-auto pb-1 scrollbar-hide -webkit-overflow-scrolling-touch">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className="flex-1 min-w-0 px-3 py-[10px] rounded-lg text-[16px] whitespace-nowrap text-center cursor-pointer border-none transition-colors"
                style={{
                  backgroundColor: categoryFilter === cat.id ? '#FFF' : '#151519',
                  color: categoryFilter === cat.id ? '#1A1A1F' : '#FFF',
                  fontWeight: categoryFilter === cat.id ? 500 : 400,
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Categories — mobile: листающийся слайдер по 2 кнопки + точки */}
        {categories.length > 0 && (
          <div className="sm:hidden flex flex-col gap-3">
            <div
              ref={categoriesScrollRef}
              onScroll={handleCategoriesScroll}
              className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -webkit-overflow-scrolling-touch"
            >
              {displayCategoryPages.map((page, pageIdx) => (
                <div key={pageIdx} className="flex gap-3 w-full shrink-0 snap-start">
                  {page.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(cat.id)}
                      className="flex-1 min-w-0 inline-flex items-center justify-center h-[44px] px-3 rounded-lg text-[16px] leading-6 cursor-pointer border-none transition-colors"
                      style={{
                        backgroundColor: categoryFilter === cat.id ? '#FFF' : '#151519',
                        color: categoryFilter === cat.id ? '#1A1A1F' : '#FFF',
                        fontWeight: categoryFilter === cat.id ? 500 : 400,
                      }}
                    >
                      <span className="block min-w-0 truncate">{cat.label}</span>
                    </button>
                  ))}
                  {page.length === 1 && categoryPages.length > 1 ? (
                    <div className="flex-1" aria-hidden />
                  ) : null}
                </div>
              ))}
            </div>

            {categoryPages.length > 1 && (
              <div className="flex items-center justify-center gap-2">
                {categoryPages.map((_, i) => (
                  <span
                    key={i}
                    className="rounded-full transition-all duration-200"
                    style={{
                      width: i === activeCategoryPage ? 16 : 6,
                      height: 6,
                      backgroundColor:
                        i === activeCategoryPage ? '#801FDB' : 'rgba(255, 255, 255, 0.24)',
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Table Header */}
        <div className="leaderboard-header grid grid-cols-[60px_1fr_60px] sm:grid-cols-[260px_1fr_100px] mb-[12px] sm:mb-[10px] mt-0 sm:mt-2 px-0 sm:px-6">
          <span className="leaderboard-header__cell text-left pl-5 sm:pl-0">Позиция</span>
          <span className="leaderboard-header__cell text-center sm:text-left">Участник</span>
          <span className="leaderboard-header__cell text-right pr-5 sm:pr-0">
            <span>{scoreColumnLabel}</span>
          </span>
        </div>

        {/* Table Body */}
        <div className="flex flex-col gap-[10px] sm:gap-6">
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-8 h-8 text-white/50 animate-spin" />
            </div>
          ) : (
            <>
              {visibleEntries.map((user, idx) => {
                const pos = idx + 1
                const isCurrentUserRow = Boolean(user?.isCurrentUser)
                return (
                  <div
                    key={`${user.id}-${user.position}`}
                    className="leaderboard-row grid grid-cols-[60px_1fr_60px] sm:grid-cols-[260px_1fr_100px] items-center px-0 sm:px-6 py-0 sm:py-[10px] min-h-[46px] sm:min-h-[61px] rounded-[8px]"
                  >
                    <div className={`flex items-center pl-5 sm:pl-0 ${isCurrentUserRow ? 'gap-2 sm:gap-10' : 'gap-1'}`}>
                      <div className="flex flex-col items-start gap-1">
                        <span className="text-white text-[15px] sm:text-2xl font-normal sm:font-medium leading-[22px] sm:leading-7">
                          {user.position || pos}
                        </span>
                        <div className="hidden sm:block self-center">
                          {pos === 1 && <div className="w-3 h-1 rounded-lg" style={{ backgroundColor: '#ffd900' }} />}
                          {pos === 2 && <div className="w-3 h-1 rounded-lg" style={{ backgroundColor: '#a1a1a1' }} />}
                          {pos === 3 && <div className="w-3 h-1 rounded-lg" style={{ backgroundColor: '#bc6d00' }} />}
                        </div>
                      </div>
                      {isCurrentUserRow ? (
                        <span
                          className="text-[13px] sm:text-2xl font-normal sm:font-medium leading-[22px] sm:leading-7"
                          style={{ color: 'rgba(255, 255, 255, 0.56)' }}
                        >
                          Вы
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-center sm:justify-start min-w-0">
                      <div className="relative inline-block sm:inline-flex sm:items-center sm:gap-4">
                        {/* Невидимая «линейка» — задаёт ширину контейнера равной ширине слова «УЧАСТНИК» в шапке. Только мобилка. */}
                        <span
                          aria-hidden
                          className="sm:hidden block text-[10px] font-medium uppercase invisible select-none leading-[22px]"
                          style={{ letterSpacing: '-0.16px' }}
                        >
                          Участник
                        </span>
                        {/* Имя: на мобилке absolute поверх линейки (не влияет на ширину контейнера), на десктопе — обычный flow. */}
                        <div className="absolute sm:relative left-0 top-1/2 sm:left-auto sm:top-auto -translate-y-1/2 sm:translate-y-0 flex items-center gap-2 sm:gap-4 whitespace-nowrap min-w-0">
                          <Link
                            href={user.username ? `/id/${user.username}` : '/profile'}
                            className="flex items-center gap-2 sm:gap-4 no-underline min-w-0"
                          >
                            <div className="hidden sm:block w-10 h-10 min-w-[40px] rounded-xl overflow-hidden flex-shrink-0">
                              <UserAvatar src={user.avatar} alt={user.name} />
                            </div>
                            <span className="text-white text-[15px] sm:text-xl font-normal sm:font-medium leading-[22px] sm:leading-7 whitespace-nowrap overflow-hidden text-ellipsis">
                              <span className="sm:hidden">{truncateMobileRatingNickname(user.username?.trim() || user.name)}</span>
                              <span className="hidden sm:inline">{user.username?.trim() || user.name}</span>
                            </span>
                          </Link>
                        </div>
                      </div>
                    </div>

                    <span className="text-white text-[15px] sm:text-xl font-normal sm:font-medium leading-[22px] sm:leading-7 text-right pr-5 sm:pr-0">
                      {formatCompetitionScoreValue(user.score, scoringMode)}
                    </span>
                  </div>
                )
              })}

              {showYouRow && (
                <div
                  className="leaderboard-row grid grid-cols-[60px_1fr_60px] sm:grid-cols-[260px_1fr_100px] items-center px-0 sm:px-6 py-0 sm:py-[10px] min-h-[46px] sm:min-h-[61px] rounded-[8px]"
                >
                  <div className="flex items-center gap-[30px] sm:gap-10 pl-5 sm:pl-0">
                    <div className="flex flex-col items-start gap-1">
                      <span className="text-white text-[15px] sm:text-2xl font-normal sm:font-medium leading-[22px] sm:leading-7">
                        {formatPinnedLeaderboardPosition(currentUser?.position)}
                      </span>
                      <div className="hidden sm:block self-center">
                        {currentUser?.position === 1 ? <div className="w-3 h-1 rounded-lg" style={{ backgroundColor: '#ffd900' }} /> : null}
                        {currentUser?.position === 2 ? <div className="w-3 h-1 rounded-lg" style={{ backgroundColor: '#a1a1a1' }} /> : null}
                        {currentUser?.position === 3 ? <div className="w-3 h-1 rounded-lg" style={{ backgroundColor: '#bc6d00' }} /> : null}
                      </div>
                    </div>
                    <span
                      className="text-[15px] sm:text-2xl font-normal sm:font-medium leading-[22px] sm:leading-7"
                      style={{ color: 'rgba(255, 255, 255, 0.56)' }}
                    >
                      Вы
                    </span>
                  </div>

                  <div className="flex items-center justify-center sm:justify-start min-w-0">
                    <div className="relative inline-block sm:inline-flex sm:items-center sm:gap-4">
                      <span
                        aria-hidden
                        className="sm:hidden block text-[10px] font-medium uppercase invisible select-none leading-[22px]"
                        style={{ letterSpacing: '-0.16px' }}
                      >
                        Участник
                      </span>
                      <div className="absolute sm:relative left-0 top-1/2 sm:left-auto sm:top-auto -translate-y-1/2 sm:translate-y-0 flex items-center gap-2 sm:gap-4 whitespace-nowrap min-w-0">
                        <Link href="/profile" className="flex items-center gap-2 sm:gap-4 no-underline min-w-0">
                          <div className="hidden sm:block w-10 h-10 min-w-[40px] rounded-xl overflow-hidden flex-shrink-0">
                            <UserAvatar src={currentUserAvatar} alt={youDisplayName} />
                          </div>
                          <span className="text-white text-[15px] sm:text-xl font-normal sm:font-medium leading-[22px] sm:leading-7 whitespace-nowrap overflow-hidden text-ellipsis">
                            <span className="sm:hidden">{truncateMobileRatingNickname(youDisplayName)}</span>
                            <span className="hidden sm:inline">{youDisplayName}</span>
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>

                  <span className="text-white text-[15px] sm:text-xl font-normal sm:font-medium leading-[22px] sm:leading-7 text-right pr-5 sm:pr-0">
                    {currentUser
                      ? formatCompetitionScoreValue(currentUser.score, scoringMode)
                      : '—'}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Full Table Button */}
        {canToggleFullTable ? (
          <button
            type="button"
            onClick={() => setShowFullTable((value) => !value)}
            className="flex px-4 sm:px-6 py-3 sm:py-4 justify-center items-center self-center rounded-lg text-[#ebebf2] sm:text-white text-[17px] sm:text-[17px] font-semibold mt-3 sm:mt-4 hover:opacity-90 transition-opacity border-none cursor-pointer bg-[#2f2f37] sm:bg-[rgba(255,255,255,0.12)]"
          >
            {showFullTable ? 'Скрыть' : 'Вся таблица'}
          </button>
        ) : null}
      </div>

      <style jsx>{`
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

        @media (min-width: 640px) {
          .leaderboard-header__cell {
            font-size: 14px;
            letter-spacing: normal;
          }
        }
      `}</style>
    </section>
  )
}
