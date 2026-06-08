'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button, Card, Badge } from '@/shared/ui'
import { Competition } from '@/entities/competition/types'
import { competitionThemeLabels, competitionLevelLabels } from '@/entities/competition/lib/theme'
import { Building2, Users, Trophy, Calendar, TrendingUp, ArrowLeft, X, BarChart3, Award, FileText, Target, Star, TrendingDown, TrendingUp as TrendingUpIcon } from 'lucide-react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface PartnerStats {
  totalCompetitions: number
  activeCompetitions: number
  closedCompetitions: number
  upcomingCompetitions: number
  totalParticipants: number
  totalPrize: number
}

interface CompetitionStats {
  competitionId: string
  participantsCount: number
  applicationsCount: number
  solutionsCount: number
  submissionsCount: number
  topParticipants: Array<{
    id: string
    name: string
    username: string
    rank: number
    score: number
    submissions: number
    lastSubmission: string
  }>
  scoreDistribution: {
    excellent: number
    good: number
    average: number
    belowAverage: number
    poor: number
  }
  averageScore: number
  medianScore: number
  bestScore: number
  participationRate: number
}

export default function PartnerDashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [stats, setStats] = useState<PartnerStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAuthorized, setIsAuthorized] = useState(false)
  const initialized = useRef(false)
  const [selectedCompetition, setSelectedCompetition] = useState<Competition | null>(null)
  const [competitionStats, setCompetitionStats] = useState<CompetitionStats | null>(null)
  const [loadingStats, setLoadingStats] = useState(false)
  const [ratingsData, setRatingsData] = useState<any>(null)

  // Проверка авторизации и загрузка данных
  useEffect(() => {
    if (initialized.current) return
    
    if (status === 'loading') return
    
    if (status === 'unauthenticated') {
      initialized.current = true
      router.push('/partner/login')
      return
    }

    if (status === 'authenticated' && session?.user) {
      initialized.current = true
      
      const userRole = (session.user as any)?.role
      const userId = (session.user as any)?.id || session.user.email
      const userEmail = session.user.email
      
      const isPartner = userRole === 'partner' || userId === 'partner-1' || userEmail === 'partner@example.com'
      
      if (isPartner) {
        setIsAuthorized(true)
        // Загружаем данные
        fetch('/api/partner/competitions')
          .then(response => {
            if (!response.ok) {
              throw new Error('Error загрузки данных')
            }
            return response.json()
          })
          .then(data => {
            setCompetitions(Array.isArray(data.competitions) ? data.competitions : [])
            setStats(data.stats || null)
            setLoading(false)
          })
          .catch(err => {
            console.error('Error loading partner data:', err)
            setError(err.message || 'Error загрузки данных')
            setLoading(false)
          })
      } else {
        router.push('/')
      }
    }
  }, [status, session, router])

  const getStatusBadge = (status: string) => {
    const labels = {
      open: 'Активно',
      closed: 'Завершено',
      upcoming: 'Скоро',
      reviewing: 'Проверка результатов',
    }
    
    const getStatusStyle = (status: string) => {
      switch (status) {
        case 'open':
          return {
            backgroundColor: 'rgba(34, 197, 94, 0.2)',
            color: '#FFF',
            border: '1px solid rgba(34, 197, 94, 0.3)',
          }
        case 'closed':
          return {
            backgroundColor: 'rgba(220, 38, 38, 0.2)',
            color: '#FFF',
            border: '1px solid rgba(220, 38, 38, 0.3)',
          }
        case 'reviewing':
          return {
            backgroundColor: 'rgba(147, 51, 234, 0.2)',
            color: '#FFF',
            border: '1px solid rgba(147, 51, 234, 0.3)',
          }
        case 'upcoming':
          return {
            backgroundColor: 'rgba(234, 179, 8, 0.2)',
            color: '#FFF',
            border: '1px solid rgba(234, 179, 8, 0.3)',
          }
        default:
          return {
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            color: '#FFF',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          }
      }
    }
    
    return (
      <span
        className="px-3 py-1.5 text-xs font-medium rounded-md"
        style={getStatusStyle(status)}
      >
        {labels[status as keyof typeof labels] || status}
      </span>
    )
  }

  const formatPrize = (value: number) => {
    return new Intl.NumberFormat('ru-RU').format(value) + ' рублей'
  }

  const handleViewStats = async (competition: Competition) => {
    setSelectedCompetition(competition)
    setLoadingStats(true)
    setCompetitionStats(null)
    setRatingsData(null)
    
    try {
      const [statsResponse, ratingsResponse] = await Promise.all([
        fetch(`/api/partner/competitions/${competition.id}/stats`),
        fetch(`/api/partner/competitions/${competition.id}/ratings`),
      ])
      
      if (!statsResponse.ok) {
        throw new Error('Error загрузки статистики')
      }
      const statsData = await statsResponse.json()
      setCompetitionStats(statsData.stats)
      
      if (ratingsResponse.ok) {
        const ratings = await ratingsResponse.json()
        setRatingsData(ratings)
      }
    } catch (err: any) {
      console.error('Error loading stats:', err)
      setError(err.message || 'Error загрузки статистики')
    } finally {
      setLoadingStats(false)
    }
  }

  const handleCloseStats = () => {
    setSelectedCompetition(null)
    setCompetitionStats(null)
  }

  if (status === 'loading' || !isAuthorized || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" style={{ marginTop: '35px' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <section 
        className="py-20"
        style={{
          backgroundColor: '#0D0512',
          marginTop: '35px',
        }}
      >
        <div 
          className="page-container"
        >
          {/* Заголовок */}
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Link href="/">
                <Button 
                  variant="secondary" 
                  size="sm"
                  className="flex items-center gap-2"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  На главную
                </Button>
              </Link>
            </div>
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
              Панель партнера
            </h1>
            <div className="flex items-center gap-3 mb-4">
              <p 
                className="text-lg"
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
                {session?.user?.name || (session?.user?.email === 'partner@example.com' ? 'Acme Exchange' : 'Партнер')}
              </p>
              <Badge 
                variant="primary" 
                className="text-xs"
                style={{
                  backgroundColor: 'rgba(168, 85, 247, 0.2)',
                  color: '#A855F7',
                  border: '1px solid rgba(168, 85, 247, 0.3)',
                }}
              >
                Партнер
              </Badge>
            </div>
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
              Статистика по совместно организованным конкурсам
            </p>
          </div>

      {error && (
        <div 
          className="px-5 py-4 rounded-lg mb-8"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#FCA5A5',
          }}
        >
          <div className="flex items-center gap-2">
            <div 
              className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: '#EF4444' }}
            >
              <X className="w-3 h-3 text-white" />
            </div>
            <p className="font-medium" style={{ color: '#FCA5A5' }}>{error}</p>
          </div>
        </div>
      )}

      {/* Статистика */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <div 
            className="p-6 rounded-xl border-l-4 border-l-purple-500 transition-all"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              borderColor: 'rgba(168, 85, 247, 0.5)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm mb-2 font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Всего конкурсов</p>
                <p className="text-3xl font-bold" style={{ color: '#FFF' }}>{stats.totalCompetitions}</p>
              </div>
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(168, 85, 247, 0.2)' }}>
                <Trophy className="w-6 h-6" style={{ color: '#A855F7' }} />
              </div>
            </div>
          </div>

          <div 
            className="p-6 rounded-xl border-l-4 border-l-green-500 transition-all"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              borderColor: 'rgba(34, 197, 94, 0.5)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm mb-2 font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Активных конкурсов</p>
                <p className="text-3xl font-bold" style={{ color: '#22C55E' }}>{stats.activeCompetitions}</p>
              </div>
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(34, 197, 94, 0.2)' }}>
                <TrendingUp className="w-6 h-6" style={{ color: '#22C55E' }} />
              </div>
            </div>
          </div>

          <div 
            className="p-6 rounded-xl border-l-4 border-l-purple-500 transition-all"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              borderColor: 'rgba(168, 85, 247, 0.5)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm mb-2 font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Участников</p>
                <p className="text-3xl font-bold" style={{ color: '#FFF' }}>{stats.totalParticipants}</p>
              </div>
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(168, 85, 247, 0.2)' }}>
                <Users className="w-6 h-6" style={{ color: '#A855F7' }} />
              </div>
            </div>
          </div>

          <div 
            className="p-6 rounded-xl border-l-4 border-l-gray-400 transition-all"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              borderColor: 'rgba(156, 163, 175, 0.5)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm mb-2 font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Завершено</p>
                <p className="text-3xl font-bold" style={{ color: '#FFF' }}>{stats.closedCompetitions}</p>
              </div>
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(156, 163, 175, 0.2)' }}>
                <Calendar className="w-6 h-6" style={{ color: '#9CA3AF' }} />
              </div>
            </div>
          </div>

          <div 
            className="p-6 rounded-xl border-l-4 border-l-purple-500 transition-all"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              borderColor: 'rgba(168, 85, 247, 0.5)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm mb-2 font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Скоро начнется</p>
                <p className="text-3xl font-bold" style={{ color: '#A855F7' }}>{stats.upcomingCompetitions}</p>
              </div>
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(168, 85, 247, 0.2)' }}>
                <Calendar className="w-6 h-6" style={{ color: '#A855F7' }} />
              </div>
            </div>
          </div>

          <div 
            className="p-6 rounded-xl border-l-4 border-l-yellow-500 transition-all"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              borderColor: 'rgba(234, 179, 8, 0.5)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm mb-2 font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Общий призовой фонд</p>
                <p className="text-3xl font-bold" style={{ color: '#FFF' }}>{formatPrize(stats.totalPrize)}</p>
              </div>
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(234, 179, 8, 0.2)' }}>
                <Trophy className="w-6 h-6" style={{ color: '#EAB308' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Список конкурсов */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-8">
          <h2 
            className={`${interTight.className} text-2xl font-bold tracking-tight`}
            style={{
              color: '#FFF',
              fontFamily: 'Inter Tight, sans-serif',
              fontWeight: 400,
            }}
          >
            Ваши конкурсы
          </h2>
          {competitions.length > 0 && (
            <Badge 
              variant="secondary" 
              className="text-sm"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: 'rgba(255, 255, 255, 0.72)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              Всего: {competitions.length}
            </Badge>
          )}
        </div>
        {competitions.length === 0 ? (
          <div 
            className="p-12 text-center rounded-xl border-2 border-dashed"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              borderColor: 'rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="max-w-md mx-auto">
              <Trophy className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.3)' }} />
              <p className="mb-2 font-medium text-lg" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>У вас пока нет совместных конкурсов</p>
              <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                Свяжитесь с администрацией платформы для организации конкурса
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6">
            {competitions.map((competition) => (
              <div
                key={competition.id}
                className="p-6 rounded-xl border-l-4 border-l-purple-500/20 transition-all cursor-pointer"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  borderColor: 'rgba(168, 85, 247, 0.2)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.4)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.2)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
                }}
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className="text-xl font-semibold" style={{ color: '#FFF' }}>{competition.title}</h3>
                      {getStatusBadge(competition.status)}
                    </div>
                    <p className="mb-5 leading-relaxed text-base" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{competition.shortDescription}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <div 
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                      >
                        <span className="font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Тема:</span>
                        <span style={{ color: 'rgba(255, 255, 255, 0.6)' }}>{competitionThemeLabels[competition.theme]}</span>
                      </div>
                      <div 
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                      >
                        <span className="font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Уровень:</span>
                        <span style={{ color: 'rgba(255, 255, 255, 0.6)' }}>{competitionLevelLabels[competition.level]}</span>
                      </div>
                      <div 
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                        style={{ backgroundColor: 'rgba(168, 85, 247, 0.2)' }}
                      >
                        <Users className="w-4 h-4" style={{ color: '#A855F7' }} />
                        <span className="font-medium" style={{ color: '#FFF' }}>{competition.participantsCount}</span>
                      </div>
                      {competition.prize && (
                        <div 
                          className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                          style={{ backgroundColor: 'rgba(234, 179, 8, 0.2)' }}
                        >
                          <Trophy className="w-4 h-4" style={{ color: '#EAB308' }} />
                          <span className="font-medium" style={{ color: '#FFF' }}>{competition.prize}</span>
                        </div>
                      )}
                      <div 
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                      >
                        <Calendar className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                        <span style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                          {new Date(competition.startDate).toLocaleDateString('ru-RU')} -{' '}
                          {new Date(competition.endDate).toLocaleDateString('ru-RU')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4 flex gap-3 flex-shrink-0">
                    <button
                      onClick={() => handleViewStats(competition)}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200"
                      style={{
                        backgroundColor: 'rgba(168, 85, 247, 0.2)',
                        color: '#A855F7',
                        border: '1px solid rgba(168, 85, 247, 0.4)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(168, 85, 247, 0.3)'
                        e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.5)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(168, 85, 247, 0.2)'
                        e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.4)'
                      }}
                    >
                      <BarChart3 className="w-4 h-4" />
                      Статистика
                    </button>
                    <Link href={`/competitions/${competition.id}`}>
                      <Button 
                        variant="secondary" 
                        size="sm" 
                        className="flex items-center gap-2"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        Посмотреть
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Модальное окно со статистикой */}
      {selectedCompetition && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseStats()
            }
          }}
        >
          <div
            className="rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            style={{
              backgroundColor: '#0D0512',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Заголовок */}
            <div
              className="sticky top-0 flex items-center justify-between p-6 z-10"
              style={{
                backgroundColor: '#0D0512',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <h2 
                className="text-2xl font-bold tracking-tight"
                style={{ color: 'rgba(255, 255, 255, 0.9)' }}
              >
                Статистика: {selectedCompetition.title}
              </h2>
              <button
                onClick={handleCloseStats}
                className="p-2 rounded-lg transition-colors"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: 'rgba(255, 255, 255, 0.72)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                  e.currentTarget.style.color = '#FFF'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                }}
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              {loadingStats ? (
                <div className="text-center py-12">
                  <div 
                    className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto"
                    style={{ borderColor: '#A855F7' }}
                  ></div>
                  <p className="mt-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Загрузка статистики...</p>
                </div>
              ) : competitionStats ? (
                <div className="space-y-6">
                  {/* Основные метрики */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div 
                      className="p-5 rounded-xl border-l-4"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        borderColor: 'rgba(168, 85, 247, 0.5)',
                      }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(168, 85, 247, 0.2)' }}>
                          <Users className="w-5 h-5" style={{ color: '#A855F7' }} />
                        </div>
                        <p className="text-sm font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Подано заявок</p>
                      </div>
                      <p className="text-2xl font-bold" style={{ color: '#FFF' }}>{competitionStats.applicationsCount}</p>
                    </div>
                    <div 
                      className="p-5 rounded-xl border-l-4"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        borderColor: 'rgba(34, 197, 94, 0.5)',
                      }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(34, 197, 94, 0.2)' }}>
                          <FileText className="w-5 h-5" style={{ color: '#22C55E' }} />
                        </div>
                        <p className="text-sm font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Отправлено решений</p>
                      </div>
                      <p className="text-2xl font-bold" style={{ color: '#FFF' }}>{competitionStats.solutionsCount}</p>
                    </div>
                    <div 
                      className="p-5 rounded-xl border-l-4"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        borderColor: 'rgba(168, 85, 247, 0.5)',
                      }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(168, 85, 247, 0.2)' }}>
                          <Target className="w-5 h-5" style={{ color: '#A855F7' }} />
                        </div>
                        <p className="text-sm font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Всего отправок</p>
                      </div>
                      <p className="text-2xl font-bold" style={{ color: '#FFF' }}>{competitionStats.submissionsCount}</p>
                    </div>
                    <div 
                      className="p-5 rounded-xl border-l-4"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        borderColor: 'rgba(249, 115, 22, 0.5)',
                      }}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(249, 115, 22, 0.2)' }}>
                          <TrendingUp className="w-5 h-5" style={{ color: '#F97316' }} />
                        </div>
                        <p className="text-sm font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Участие</p>
                      </div>
                      <p className="text-2xl font-bold" style={{ color: '#FFF' }}>{competitionStats.participationRate}%</p>
                    </div>
                  </div>

                  {/* Оценки */}
                  <div 
                    className="p-6 rounded-xl border-l-4"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      borderColor: 'rgba(168, 85, 247, 0.5)',
                    }}
                  >
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2" style={{ color: '#FFF' }}>
                      <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(168, 85, 247, 0.2)' }}>
                        <Award className="w-5 h-5" style={{ color: '#A855F7' }} />
                      </div>
                      Оценки чемпионата
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold" style={{ color: '#22C55E' }}>{competitionStats.bestScore.toFixed(2)}</p>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Лучший результат</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold" style={{ color: '#A855F7' }}>{competitionStats.averageScore.toFixed(2)}</p>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Средний балл</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold" style={{ color: '#A855F7' }}>{competitionStats.medianScore.toFixed(2)}</p>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Медианный балл</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold" style={{ color: '#FFF' }}>{competitionStats.participantsCount}</p>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Участников</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold" style={{ color: '#FFF' }}>{competitionStats.solutionsCount}</p>
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Решений</p>
                      </div>
                    </div>
                    
                    {/* Распределение оценок */}
                    <div className="mt-6">
                      <h4 className="text-sm font-semibold mb-3" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Распределение оценок</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Отлично (90-100%)</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 rounded-full h-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                              <div 
                                className="h-2 rounded-full" 
                                style={{ 
                                  width: `${(competitionStats.scoreDistribution.excellent / competitionStats.participantsCount) * 100}%`,
                                  backgroundColor: '#22C55E'
                                }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium w-8 text-right" style={{ color: '#FFF' }}>{competitionStats.scoreDistribution.excellent}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Хорошо (80-89%)</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 rounded-full h-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                              <div 
                                className="h-2 rounded-full" 
                                style={{ 
                                  width: `${(competitionStats.scoreDistribution.good / competitionStats.participantsCount) * 100}%`,
                                  backgroundColor: '#A855F7'
                                }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium w-8 text-right" style={{ color: '#FFF' }}>{competitionStats.scoreDistribution.good}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Средне (70-79%)</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 rounded-full h-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                              <div 
                                className="h-2 rounded-full" 
                                style={{ 
                                  width: `${(competitionStats.scoreDistribution.average / competitionStats.participantsCount) * 100}%`,
                                  backgroundColor: '#EAB308'
                                }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium w-8 text-right" style={{ color: '#FFF' }}>{competitionStats.scoreDistribution.average}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Ниже среднего (60-69%)</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 rounded-full h-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                              <div 
                                className="h-2 rounded-full" 
                                style={{ 
                                  width: `${(competitionStats.scoreDistribution.belowAverage / competitionStats.participantsCount) * 100}%`,
                                  backgroundColor: '#F97316'
                                }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium w-8 text-right" style={{ color: '#FFF' }}>{competitionStats.scoreDistribution.belowAverage}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Плохо (&lt;60%)</span>
                          <div className="flex items-center gap-2">
                            <div className="w-32 rounded-full h-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                              <div 
                                className="h-2 rounded-full" 
                                style={{ 
                                  width: `${(competitionStats.scoreDistribution.poor / competitionStats.participantsCount) * 100}%`,
                                  backgroundColor: '#EF4444'
                                }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium w-8 text-right" style={{ color: '#FFF' }}>{competitionStats.scoreDistribution.poor}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Оценки участников и NPS */}
                  {ratingsData && ratingsData.totalRatings > 0 && (
                    <div 
                      className="p-6 rounded-xl border-2"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        borderColor: 'rgba(168, 85, 247, 0.2)',
                      }}
                    >
                      <h3 className="text-lg font-semibold mb-6 flex items-center gap-2" style={{ color: '#FFF' }}>
                        <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(234, 179, 8, 0.2)' }}>
                          <Star className="w-5 h-5" style={{ color: '#EAB308' }} />
                        </div>
                        Оценки участников
                      </h3>
                      
                      {/* NPS */}
                      <div 
                        className="mb-6 p-4 rounded-lg border"
                        style={{
                          background: 'linear-gradient(to right, rgba(168, 85, 247, 0.1), rgba(168, 85, 247, 0.05))',
                          borderColor: 'rgba(168, 85, 247, 0.3)',
                        }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="text-sm font-medium" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Net Promoter Score (NPS)</p>
                            <p className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                              {ratingsData.totalRatings} {ratingsData.totalRatings === 1 ? 'оценка' : ratingsData.totalRatings < 5 ? 'оценки' : 'оценок'}
                            </p>
                          </div>
                          <div className="text-right">
                            <div 
                              className="text-4xl font-bold"
                              style={{
                                color: ratingsData.nps >= 50 ? '#22C55E' :
                                       ratingsData.nps >= 0 ? '#EAB308' :
                                       '#EF4444'
                              }}
                            >
                              {ratingsData.nps > 0 ? '+' : ''}{ratingsData.nps}
                            </div>
                            <div className="flex items-center gap-1 mt-1">
                              {ratingsData.nps >= 50 ? (
                                <TrendingUpIcon className="w-4 h-4" style={{ color: '#22C55E' }} />
                              ) : ratingsData.nps < 0 ? (
                                <TrendingDown className="w-4 h-4" style={{ color: '#EF4444' }} />
                              ) : null}
                              <span 
                                className="text-xs font-medium"
                                style={{
                                  color: ratingsData.nps >= 50 ? '#22C55E' :
                                         ratingsData.nps >= 0 ? '#EAB308' :
                                         '#EF4444'
                                }}
                              >
                                {ratingsData.nps >= 50 ? 'Отлично' :
                                 ratingsData.nps >= 0 ? 'Хорошо' :
                                 'Требует внимания'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(168, 85, 247, 0.3)' }}>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                            <span>
                              Промоутеры (9-10):{' '}
                              {ratingsData.ratings.filter((r: { scores?: Record<string, number> }) => {
                                const vals = Object.values(r.scores ?? {})
                                if (!vals.length) return false
                                const avg10 = vals.reduce((s, v) => s + v, 0) / vals.length / 10
                                return avg10 >= 9
                              }).length}
                            </span>
                            <span>
                              Нейтральные (7-8):{' '}
                              {ratingsData.ratings.filter((r: { scores?: Record<string, number> }) => {
                                const vals = Object.values(r.scores ?? {})
                                if (!vals.length) return false
                                const avg10 = vals.reduce((s, v) => s + v, 0) / vals.length / 10
                                return avg10 >= 7 && avg10 <= 8
                              }).length}
                            </span>
                            <span>
                              Детракторы (0-6):{' '}
                              {ratingsData.ratings.filter((r: { scores?: Record<string, number> }) => {
                                const vals = Object.values(r.scores ?? {})
                                if (!vals.length) return false
                                const avg10 = vals.reduce((s, v) => s + v, 0) / vals.length / 10
                                return avg10 <= 6
                              }).length}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Средние оценки по критериям */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {(ratingsData.criteria ?? []).map(
                          (
                            criterion: { id: string; label: string },
                            index: number,
                          ) => {
                            const avg100 = ratingsData.criterionAverages?.[criterion.id] ?? 0
                            const avg10 = (avg100 / 10).toFixed(1)
                            const colors = ['#EAB308', '#A855F7', '#22C55E', '#EF5541']
                            const color = colors[index % colors.length]
                            return (
                              <div
                                key={criterion.id}
                                className="p-4 rounded-lg border"
                                style={{
                                  backgroundColor: `${color}1a`,
                                  borderColor: `${color}4d`,
                                }}
                              >
                                <p
                                  className="text-sm font-medium mb-2"
                                  style={{ color: 'rgba(255, 255, 255, 0.9)' }}
                                >
                                  {criterion.label}
                                </p>
                                <p className="text-3xl font-bold" style={{ color }}>
                                  {avg10}
                                </p>
                                <p className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                  из 10
                                </p>
                              </div>
                            )
                          },
                        )}
                      </div>
                    </div>
                  )}

                  {/* Топ участников */}
                  <div 
                    className="p-6 rounded-xl border-l-4"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      borderColor: 'rgba(234, 179, 8, 0.5)',
                    }}
                  >
                    <h3 className="text-lg font-semibold mb-6 flex items-center gap-2" style={{ color: '#FFF' }}>
                      <div className="p-2 rounded-lg" style={{ backgroundColor: 'rgba(234, 179, 8, 0.2)' }}>
                        <Trophy className="w-5 h-5" style={{ color: '#EAB308' }} />
                      </div>
                      Топ участников
                    </h3>
                    <div className="space-y-3">
                      {competitionStats.topParticipants.map((participant) => (
                        <div
                          key={participant.id}
                          className="flex items-center justify-between p-4 rounded-lg transition-all duration-200"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          }}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                              participant.rank === 1 ? 'bg-yellow-500' :
                              participant.rank === 2 ? 'bg-gray-400' :
                              participant.rank === 3 ? 'bg-orange-600' :
                              'bg-gray-300'
                            }`}>
                              {participant.rank}
                            </div>
                            <div>
                              <p className="font-semibold" style={{ color: '#FFF' }}>{participant.name}</p>
                              <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>@{participant.username}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right">
                              <p className="text-lg font-bold" style={{ color: '#A855F7' }}>{participant.score.toFixed(2)}</p>
                              <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Балл</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>{participant.submissions}</p>
                              <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Отправок</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                {new Date(participant.lastSubmission).toLocaleDateString('ru-RU')}
                              </p>
                              <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Последняя</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Не удалось загрузить статистику</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
        </div>
      </section>
    </div>
  )
}
