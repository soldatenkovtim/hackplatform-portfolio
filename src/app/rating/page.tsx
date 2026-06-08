'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { TrendingUp, ChevronDown, ChevronUp, Activity, Target, UserPlus, Check, ExternalLink } from 'lucide-react'
import { iconImages } from '@/shared/config/icon-images'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface RatingUser {
  id: string
  name: string
  username: string
  avatar?: string
  score: number
  position: number
  change?: number
  isFollowing?: boolean
  isEmpty?: boolean // для пустых позиций
}

interface RatingPosition {
  position: number
  user: RatingUser | null
}

interface Competition {
  id: string
  title: string
}

type PeriodFilter = 'week' | 'month' | 'year' | 'all'
type RatingType = 'general' | 'activity' | 'competition'

const periodLabels: Record<PeriodFilter, string> = {
  week: 'Неделя',
  month: 'Месяц',
  year: 'Год',
  all: 'Все время',
}

const ratingTypeLabels: Record<RatingType, string> = {
  general: 'Общий рейтинг',
  activity: 'Топ активности',
  competition: 'По соревнованиям',
}

// Общее количество позиций в рейтинге
const TOTAL_POSITIONS = 100
const INITIAL_VISIBLE = 10

export default function RatingPage() {
  const { data: session } = useSession()
  const [users, setUsers] = useState<RatingUser[]>([])
  const [ratingPositions, setRatingPositions] = useState<RatingPosition[]>([])
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [loading, setLoading] = useState(true)
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all')
  const [ratingType, setRatingType] = useState<RatingType>('general')
  const [selectedCompetitionId, setSelectedCompetitionId] = useState<string | null>(null)
  const [showCompetitionSelect, setShowCompetitionSelect] = useState(false)
  const [followingUsers, setFollowingUsers] = useState<Set<string>>(new Set())
  const [isFollowingLoading, setIsFollowingLoading] = useState<Record<string, boolean>>({})
  const [isExpanded, setIsExpanded] = useState(false)
  const selectRef = useRef<HTMLDivElement>(null)

  // Загрузка списка соревнований
  useEffect(() => {
    const loadCompetitions = async () => {
      try {
        const response = await fetch('/api/competitions')
        if (response.ok) {
          const data = await response.json()
          setCompetitions(data)
        }
      } catch (error) {
        console.error('Error загрузки соревнований:', error)
      }
    }
    loadCompetitions()
  }, [])

  // Загрузка списка подписок
  useEffect(() => {
    const loadFollowing = async () => {
      if (!session?.user) return
      try {
        const response = await fetch('/api/profile/following')
        if (response.ok) {
          const data = await response.json()
          setFollowingUsers(new Set(data.followingIds || []))
        }
      } catch (error) {
        console.error('Error загрузки подписок:', error)
      }
    }
    loadFollowing()
  }, [session])

  // Загрузка данных рейтинга
  useEffect(() => {
    const loadRating = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        params.set('period', periodFilter)
        params.set('type', ratingType)
        if (ratingType === 'competition' && selectedCompetitionId) {
          params.set('competition_id', selectedCompetitionId)
        }

        const response = await fetch(`/api/rating/leaderboard?${params.toString()}`)
        if (!response.ok) {
          throw new Error('bad response')
        }
        const data = await response.json()
        const list = (data.users || []) as Array<{
          id: string
          name: string
          username: string
          avatar?: string
          score: number
          position: number
          change?: number
        }>

        const finalUsers: RatingUser[] = list.map((u) => ({
          id: u.id,
          name: u.name,
          username: u.username,
          avatar: u.avatar,
          score: u.score,
          position: u.position,
          change: u.change ?? 0,
          isFollowing: followingUsers.has(u.id),
        }))

        setUsers(finalUsers)

        const positions: RatingPosition[] = []
        for (let i = 1; i <= TOTAL_POSITIONS; i++) {
          const user = finalUsers.find((u) => u.position === i)
          positions.push({
            position: i,
            user: user || null,
          })
        }
        setRatingPositions(positions)
      } catch (error) {
        console.error('Error загрузки рейтинга:', error)
        setUsers([])
        setRatingPositions([])
      } finally {
        setLoading(false)
      }
    }

    loadRating()
  }, [periodFilter, ratingType, selectedCompetitionId, followingUsers])

  // Закрываем выпадающий список при клике вне его
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setShowCompetitionSelect(false)
      }
    }

    if (showCompetitionSelect) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showCompetitionSelect])

  const getPositionIcon = (position: number) => {
    switch (position) {
      case 1:
        return (
          <img
            src={iconImages.ratingPlace1}
            alt=""
            className="w-12 h-12 object-contain"
            style={{ mixBlendMode: 'lighten' }}
          />
        )
      case 2:
        return (
          <img
            src={iconImages.ratingPlace2}
            alt=""
            className="w-12 h-12 object-contain"
            style={{ mixBlendMode: 'lighten' }}
          />
        )
      case 3:
        return (
          <img
            src={iconImages.ratingPlace3}
            alt=""
            className="w-12 h-12 object-contain"
            style={{ mixBlendMode: 'lighten' }}
          />
        )
      default:
        return (
          <span
            style={{
              color: 'rgba(255, 255, 255, 0.72)',
              fontFamily: 'Inter, sans-serif',
              fontSize: '16px',
              fontWeight: 600,
              minWidth: '24px',
              textAlign: 'center',
            }}
          >
            {position}
          </span>
        )
    }
  }

  const selectedCompetition = competitions.find((c) => c.id === selectedCompetitionId)

  const handleFollowToggle = async (userId: string, currentFollowing: boolean) => {
    if (!session?.user) {
      alert('Для подписки на пользователей необходимо войти в систему')
      return
    }

    setIsFollowingLoading((prev) => ({ ...prev, [userId]: true }))

    try {
      const response = await fetch('/api/profile/follow', {
        method: currentFollowing ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Error при изменении подписки')
      }

      const data = await response.json()
      
      if (currentFollowing) {
        setFollowingUsers((prev) => {
          const newSet = new Set(prev)
          newSet.delete(userId)
          return newSet
        })
      } else {
        setFollowingUsers((prev) => new Set([...prev, userId]))
      }
      
      // Обновляем состояние в списке пользователей
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, isFollowing: !currentFollowing } : user
        )
      )
    } catch (error: any) {
      console.error('Error при изменении подписки:', error)
      alert(error.message || 'Error при изменении подписки. Попробуйте позже.')
    } finally {
      setIsFollowingLoading((prev) => ({ ...prev, [userId]: false }))
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <section
        className="py-20"
        style={{
          backgroundColor: '#0D0512',
          marginTop: '40px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '1440px',
            margin: '0 auto',
            paddingLeft: '155px',
            paddingRight: '155px',
          }}
        >
          <div className="mb-12">
            <h1
              className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: '1.15',
                marginBottom: '1rem',
              }}
            >
              Рейтинг участников
            </h1>
            <p
              className="text-lg max-w-2xl"
              style={{
                color: 'rgba(255, 255, 255, 0.72)',
                fontFamily: 'Inter, sans-serif',
                fontSize: '1.125rem',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: '1.5rem',
                letterSpacing: '-0.17px',
              }}
            >
              Топ участников платформы по результатам соревнований и активности
            </p>
          </div>

          {/* Filterы */}
          <div
            className="rounded-xl p-6 mb-8"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="space-y-6">
              {/* Тип рейтинга */}
              <div>
                <label
                  className="block mb-3"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                  }}
                >
                  Тип рейтинга
                </label>
                <div className="flex gap-3 flex-wrap">
                  {(Object.keys(ratingTypeLabels) as RatingType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        setRatingType(type)
                        if (type !== 'competition') {
                          setSelectedCompetitionId(null)
                        }
                      }}
                      className="px-4 py-2 rounded-lg transition-all flex items-center gap-2"
                      style={{
                        backgroundColor:
                          ratingType === type
                            ? 'rgba(255, 255, 255, 0.15)'
                            : 'rgba(255, 255, 255, 0.05)',
                        color: ratingType === type ? '#FFF' : 'rgba(255, 255, 255, 0.72)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 500,
                      }}
                      onMouseEnter={(e) => {
                        if (ratingType !== type) {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (ratingType !== type) {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        }
                      }}
                    >
                      {type === 'activity' && <Activity className="w-4 h-4" />}
                      {type === 'competition' && <Target className="w-4 h-4" />}
                      {ratingTypeLabels[type]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Выбор соревнования (если выбран тип "по соревнованиям") */}
              {ratingType === 'competition' && (
                <div>
                  <label
                    className="block mb-3"
                    style={{
                      color: 'rgba(255, 255, 255, 0.72)',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                    }}
                  >
                    Соревнование
                  </label>
                  <div className="relative" ref={selectRef}>
                    <button
                      onClick={() => setShowCompetitionSelect(!showCompetitionSelect)}
                      className="w-full px-4 py-2 rounded-lg transition-all flex items-center justify-between"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        color: selectedCompetition ? '#FFF' : 'rgba(255, 255, 255, 0.5)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                      }}
                    >
                      <span>
                        {selectedCompetition ? selectedCompetition.title : 'Выберите соревнование'}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          showCompetitionSelect ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {showCompetitionSelect && (
                      <div
                        className="absolute top-full left-0 right-0 mt-2 rounded-lg overflow-hidden z-10 max-h-60 overflow-y-auto"
                        style={{
                          backgroundColor: 'rgba(13, 5, 18, 0.95)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          backdropFilter: 'blur(10px)',
                        }}
                      >
                        <button
                          onClick={() => {
                            setSelectedCompetitionId(null)
                            setShowCompetitionSelect(false)
                          }}
                          className="w-full px-4 py-2 text-left transition-colors"
                          style={{
                            color: selectedCompetitionId === null ? '#FFF' : 'rgba(255, 255, 255, 0.72)',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            backgroundColor:
                              selectedCompetitionId === null
                                ? 'rgba(255, 255, 255, 0.1)'
                                : 'transparent',
                          }}
                          onMouseEnter={(e) => {
                            if (selectedCompetitionId !== null) {
                              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (selectedCompetitionId !== null) {
                              e.currentTarget.style.backgroundColor = 'transparent'
                            }
                          }}
                        >
                          Все соревнования
                        </button>
                        {competitions.map((competition) => (
                          <button
                            key={competition.id}
                            onClick={() => {
                              setSelectedCompetitionId(competition.id)
                              setShowCompetitionSelect(false)
                            }}
                            className="w-full px-4 py-2 text-left transition-colors"
                            style={{
                              color:
                                selectedCompetitionId === competition.id
                                  ? '#FFF'
                                  : 'rgba(255, 255, 255, 0.72)',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              backgroundColor:
                                selectedCompetitionId === competition.id
                                  ? 'rgba(255, 255, 255, 0.1)'
                                  : 'transparent',
                            }}
                            onMouseEnter={(e) => {
                              if (selectedCompetitionId !== competition.id) {
                                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (selectedCompetitionId !== competition.id) {
                                e.currentTarget.style.backgroundColor = 'transparent'
                              }
                            }}
                          >
                            {competition.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Период (скрыт для соревнований) */}
              {ratingType !== 'competition' && (
                <div>
                  <label
                    className="block mb-3"
                    style={{
                      color: 'rgba(255, 255, 255, 0.72)',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                    }}
                  >
                    Период
                  </label>
                  <div className="flex gap-3 flex-wrap">
                    {(Object.keys(periodLabels) as PeriodFilter[]).map((period) => (
                      <button
                        key={period}
                        onClick={() => setPeriodFilter(period)}
                        className="px-4 py-2 rounded-lg transition-all"
                        style={{
                          backgroundColor:
                            periodFilter === period
                              ? 'rgba(255, 255, 255, 0.15)'
                              : 'rgba(255, 255, 255, 0.05)',
                          color: periodFilter === period ? '#FFF' : 'rgba(255, 255, 255, 0.72)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 500,
                        }}
                        onMouseEnter={(e) => {
                          if (periodFilter !== period) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (periodFilter !== period) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          }
                        }}
                      >
                        {periodLabels[period]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p
                className="text-lg"
                style={{
                  color: 'rgba(255, 255, 255, 0.72)',
                }}
              >
                Загрузка рейтинга...
              </p>
            </div>
          ) : ratingPositions.length === 0 ? (
            <div className="text-center py-12">
              <p
                className="text-lg"
                style={{
                  color: 'rgba(255, 255, 255, 0.72)',
                }}
              >
                Рейтинг пока пуст
              </p>
            </div>
          ) : (
            <div>
              <div
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '16px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  overflow: 'hidden',
                }}
              >
                <div
                  className="grid grid-cols-12 gap-4 py-4 px-6"
                  style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  }}
                >
                  <div className="col-span-1 text-center">
                    <span
                      style={{
                        color: 'rgba(255, 255, 255, 0.72)',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}
                    >
                      Место
                    </span>
                  </div>
                  <div className="col-span-5">
                    <span
                      style={{
                        color: 'rgba(255, 255, 255, 0.72)',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}
                    >
                      Участник
                    </span>
                  </div>
                  <div className="col-span-3 text-center">
                    <span
                      style={{
                        color: 'rgba(255, 255, 255, 0.72)',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}
                    >
                      Очки
                    </span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span
                      style={{
                        color: 'rgba(255, 255, 255, 0.72)',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}
                    >
                      Изменение
                    </span>
                  </div>
                  <div className="col-span-1 text-center">
                    <span
                      style={{
                        color: 'rgba(255, 255, 255, 0.72)',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}
                    >
                      Действия
                    </span>
                  </div>
                </div>

                {ratingPositions.slice(0, isExpanded ? TOTAL_POSITIONS : INITIAL_VISIBLE).map((pos) => (
                  <div
                    key={pos.position}
                    className="grid grid-cols-12 gap-4 py-4 px-6 items-center hover:bg-white/5 transition-colors"
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                      opacity: pos.user ? 1 : 0.5,
                    }}
                  >
                    <div className="col-span-1 flex justify-center">
                      {getPositionIcon(pos.position)}
                    </div>
                    {pos.user ? (
                      <>
                        <div className="col-span-5 flex items-center gap-3">
                          <Link
                            href={`/profile?username=${pos.user.username}`}
                            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                          >
                            {pos.user.avatar ? (
                              <img
                                src={pos.user.avatar}
                                alt={pos.user.name}
                                className="w-10 h-10 rounded-full object-cover"
                                style={{
                                  border: '1px solid rgba(255, 255, 255, 0.1)',
                                }}
                              />
                            ) : (
                              <div
                                className="w-10 h-10 rounded-full text-white flex items-center justify-center font-medium"
                                style={{
                                  background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                                  border: '1px solid rgba(255, 255, 255, 0.1)',
                                }}
                              >
                                {pos.user.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div
                                className="flex items-center gap-2"
                                style={{
                                  color: '#FFF',
                                  fontFamily: 'Inter, sans-serif',
                                  fontSize: '16px',
                                  fontWeight: 500,
                                  lineHeight: '24px',
                                }}
                              >
                                {pos.user.name}
                                <ExternalLink className="w-3 h-3 opacity-50" />
                              </div>
                              <div
                                style={{
                                  color: 'rgba(255, 255, 255, 0.5)',
                                  fontFamily: 'Inter, sans-serif',
                                  fontSize: '14px',
                                  lineHeight: '20px',
                                }}
                              >
                                @{pos.user.username}
                              </div>
                            </div>
                          </Link>
                        </div>
                        <div className="col-span-3 text-center">
                          <span
                            style={{
                              color: '#FFF',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '18px',
                              fontWeight: 600,
                            }}
                          >
                            {pos.user.score.toLocaleString()}
                          </span>
                        </div>
                        <div className="col-span-2 flex justify-center items-center gap-2">
                          {pos.user.change !== undefined && pos.user.change !== 0 && (
                            <>
                              <TrendingUp
                                className={`w-4 h-4 ${
                                  pos.user.change > 0 ? 'rotate-0' : 'rotate-180'
                                }`}
                                style={{
                                  color: pos.user.change > 0 ? '#10B981' : '#EF4444',
                                }}
                              />
                              <span
                                style={{
                                  color: pos.user.change > 0 ? '#10B981' : '#EF4444',
                                  fontFamily: 'Inter, sans-serif',
                                  fontSize: '14px',
                                  fontWeight: 500,
                                }}
                              >
                                {Math.abs(pos.user.change)}
                              </span>
                            </>
                          )}
                          {pos.user.change === 0 && (
                            <span
                              style={{
                                color: 'rgba(255, 255, 255, 0.5)',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                              }}
                            >
                              —
                            </span>
                          )}
                        </div>
                        <div className="col-span-1 flex justify-start items-center" style={{ paddingLeft: '8px' }}>
                          {!session?.user ? (
                            <button
                              onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                alert('Для подписки на пользователей необходимо войти в систему')
                              }}
                              className="px-2 py-1.5 rounded-lg transition-all flex items-center gap-1.5"
                              style={{
                                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                color: 'rgba(255, 255, 255, 0.5)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '11px',
                                fontWeight: 500,
                                cursor: 'not-allowed',
                              }}
                              title="Войдите, чтобы подписаться"
                            >
                              <UserPlus className="w-3 h-3" />
                              <span>+</span>
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                handleFollowToggle(pos.user!.id, pos.user!.isFollowing || false)
                              }}
                              disabled={isFollowingLoading[pos.user.id]}
                              className="px-2 py-1.5 rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-50"
                              style={{
                                backgroundColor: pos.user.isFollowing
                                  ? 'rgba(255, 255, 255, 0.1)'
                                  : 'rgba(165, 90, 255, 0.2)',
                                color: pos.user.isFollowing ? '#FFF' : '#A55AFF',
                                border: `1px solid ${pos.user.isFollowing ? 'rgba(255, 255, 255, 0.2)' : '#A55AFF'}`,
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '11px',
                                fontWeight: 500,
                              }}
                              onMouseEnter={(e) => {
                                if (!isFollowingLoading[pos.user!.id] && session?.user) {
                                  e.currentTarget.style.backgroundColor = pos.user!.isFollowing
                                    ? 'rgba(255, 255, 255, 0.15)'
                                    : 'rgba(165, 90, 255, 0.3)'
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (!isFollowingLoading[pos.user!.id] && session?.user) {
                                  e.currentTarget.style.backgroundColor = pos.user!.isFollowing
                                    ? 'rgba(255, 255, 255, 0.1)'
                                    : 'rgba(165, 90, 255, 0.2)'
                                }
                              }}
                            >
                              {isFollowingLoading[pos.user.id] ? (
                                <span>...</span>
                              ) : pos.user.isFollowing ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>Подписка</span>
                                </>
                              ) : (
                                <>
                                  <UserPlus className="w-3 h-3" />
                                  <span>+</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Пустая позиция - место свободно */}
                        <div className="col-span-5 flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center"
                            style={{
                              backgroundColor: 'rgba(255, 255, 255, 0.05)',
                              border: '1px dashed rgba(255, 255, 255, 0.2)',
                            }}
                          >
                            <span style={{ color: 'rgba(255, 255, 255, 0.3)', fontSize: '16px' }}>?</span>
                          </div>
                          <div>
                            <div
                              style={{
                                color: 'rgba(255, 255, 255, 0.4)',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '16px',
                                fontWeight: 500,
                                lineHeight: '24px',
                              }}
                            >
                              Место свободно
                            </div>
                            <div
                              style={{
                                color: 'rgba(255, 255, 255, 0.3)',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                lineHeight: '20px',
                              }}
                            >
                              Станьте участником
                            </div>
                          </div>
                        </div>
                        <div className="col-span-3 text-center">
                          <span
                            style={{
                              color: 'rgba(255, 255, 255, 0.3)',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '18px',
                              fontWeight: 600,
                            }}
                          >
                            —
                          </span>
                        </div>
                        <div className="col-span-2 flex justify-center items-center gap-2">
                          <span
                            style={{
                              color: 'rgba(255, 255, 255, 0.3)',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                            }}
                          >
                            —
                          </span>
                        </div>
                        <div className="col-span-1 flex justify-start items-center" style={{ paddingLeft: '8px' }}>
                          {/* Пустая ячейка для пустых позиций */}
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>

              {/* Кнопка развернуть/свернуть */}
              <div className="flex justify-center mt-6">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="px-6 py-3 rounded-xl transition-all flex items-center gap-2"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    color: '#FFF',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      <span>Свернуть список</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      <span>Развернуть весь топ ({TOTAL_POSITIONS} мест)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
