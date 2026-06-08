'use client'

import { useState, useEffect, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, Badge, Button, Input } from '@/shared/ui'
import {
  Trophy,
  TrendingUp,
  FileText,
  ArrowLeft,
  Calendar,
  Award,
  CheckCircle2,
  Clock,
  Filter,
  X,
  User,
  Users,
  Search,
} from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

type WorkType = 'competition' | 'solution'
type Ownership = 'own' | 'collaboration'

interface Competition {
  id: string
  title: string
  status: 'active' | 'completed' | 'upcoming'
  rank?: number
  score?: number
  joinedAt: string
  progress?: number
  tags: string[]
  workType: 'competition'
  ownership: Ownership
}

interface Solution {
  id: string
  competitionId: string
  competitionTitle: string
  submittedAt: string
  score: number
  status: 'accepted' | 'pending' | 'rejected'
  version?: number
  tags: string[]
  workType: 'solution'
  ownership: Ownership
}

type WorkItem = Competition | Solution

export default function WorksPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [solutions, setSolutions] = useState<Solution[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'solutions' | 'competitions'>('overview')
  const [filters, setFilters] = useState<{
    search: string
    tags: string[]
    workTypes: WorkType[]
    ownership: Ownership[]
  }>({
    search: '',
    tags: [],
    workTypes: [],
    ownership: [],
  })

  useEffect(() => {
    if (status === 'loading') return
    
    if (status === 'unauthenticated') {
      router.push('/auth')
      return
    }

    // Загружаем данные о работах пользователя
    const loadWorks = async () => {
      try {
        setIsLoading(true)
        
        // Загружаем соревнования из API
        const competitionsResponse = await fetch('/api/competitions')
        if (competitionsResponse.ok) {
          const apiCompetitions = await competitionsResponse.json()
          
          // Преобразуем соревнования в формат для страницы работ
          // TODO: В будущем нужно получать реальные данные о участии пользователя (rank, score, joinedAt, progress)
          const userCompetitions: Competition[] = apiCompetitions.map((comp: any) => ({
            id: comp.id,
            title: comp.title,
            status: comp.status === 'open' ? 'active' : comp.status === 'closed' ? 'completed' : 'upcoming',
            rank: undefined, // Будет загружаться из API участия
            score: undefined, // Будет загружаться из API участия
            joinedAt: comp.startDate ? new Date(comp.startDate).toISOString() : new Date().toISOString(),
            progress: 0, // Будет загружаться из API участия
            tags: comp.tags || [],
            workType: 'competition' as const,
            ownership: 'own' as const,
          }))
          
          setCompetitions(userCompetitions)
        }

        // Mock данные для решений (пока нет API для решений)
        const mockSolutions: Solution[] = []
        setSolutions(mockSolutions)
      } catch (error) {
        console.error('Error loading works:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadWorks()
  }, [status, router])

  // Получаем все уникальные теги из работ
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>()
    competitions.forEach((comp) => comp.tags.forEach((tag) => tagsSet.add(tag)))
    solutions.forEach((sol) => sol.tags.forEach((tag) => tagsSet.add(tag)))
    return Array.from(tagsSet).sort()
  }, [competitions, solutions])

  // Filterация работ
  const filteredCompetitions = useMemo(() => {
    let filtered = [...competitions]

    // Search
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(
        (comp) =>
          comp.title.toLowerCase().includes(searchLower) ||
          comp.tags.some((tag) => tag.toLowerCase().includes(searchLower))
      )
    }

    // Filter по тегам
    if (filters.tags.length > 0) {
      filtered = filtered.filter((comp) =>
        filters.tags.some((filterTag) =>
          comp.tags.some((compTag) => compTag.toLowerCase() === filterTag.toLowerCase())
        )
      )
    }

    // Filter по типу работы
    if (filters.workTypes.length > 0) {
      filtered = filtered.filter((comp) => filters.workTypes.includes(comp.workType))
    }

    // Filter по владельцу
    if (filters.ownership.length > 0) {
      filtered = filtered.filter((comp) => filters.ownership.includes(comp.ownership))
    }

    return filtered
  }, [competitions, filters])

  const filteredSolutions = useMemo(() => {
    let filtered = [...solutions]

    // Search
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(
        (sol) =>
          sol.competitionTitle.toLowerCase().includes(searchLower) ||
          sol.tags.some((tag) => tag.toLowerCase().includes(searchLower))
      )
    }

    // Filter по тегам
    if (filters.tags.length > 0) {
      filtered = filtered.filter((sol) =>
        filters.tags.some((filterTag) =>
          sol.tags.some((solTag) => solTag.toLowerCase() === filterTag.toLowerCase())
        )
      )
    }

    // Filter по типу работы
    if (filters.workTypes.length > 0) {
      filtered = filtered.filter((sol) => filters.workTypes.includes(sol.workType))
    }

    // Filter по владельцу
    if (filters.ownership.length > 0) {
      filtered = filtered.filter((sol) => filters.ownership.includes(sol.ownership))
    }

    return filtered
  }, [solutions, filters])

  const handleTagToggle = (tag: string) => {
    setFilters((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }))
  }

  const handleWorkTypeToggle = (workType: WorkType) => {
    setFilters((prev) => ({
      ...prev,
      workTypes: prev.workTypes.includes(workType)
        ? prev.workTypes.filter((t) => t !== workType)
        : [...prev.workTypes, workType],
    }))
  }

  const handleOwnershipToggle = (ownership: Ownership) => {
    setFilters((prev) => ({
      ...prev,
      ownership: prev.ownership.includes(ownership)
        ? prev.ownership.filter((o) => o !== ownership)
        : [...prev.ownership, ownership],
    }))
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      tags: [],
      workTypes: [],
      ownership: [],
    })
  }

  const hasActiveFilters =
    filters.search ||
    filters.tags.length > 0 ||
    filters.workTypes.length > 0 ||
    filters.ownership.length > 0

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0D0512' }}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: '#FFF' }}></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <section 
        className="py-20 page-section"
        style={{
          backgroundColor: '#0D0512',
          
        }}
      >
        <div className="page-container">
          {/* Кнопка возврата в профиль */}
          <div className="mb-6">
            <button
              onClick={() => router.push('/profile')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                color: 'rgba(255, 255, 255, 0.72)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              Вернуться в профиль
            </button>
          </div>

          {/* Заголовок и описание */}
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
              Ваши работы
            </h1>
            <p 
              className="text-lg max-w-3xl"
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
              Здесь будут храниться все ваши работы, которые вы ранее отправляли и чемпионаты, 
              в которых участвуете или участвовали.
            </p>
          </div>

          {/* Табы */}
          <div className="flex border-b mb-6" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
            <button
              onClick={() => setActiveTab('overview')}
              className="px-6 py-3 font-medium transition-colors relative"
              style={{
                color: activeTab === 'overview' ? '#FFF' : 'rgba(255, 255, 255, 0.72)',
              }}
            >
              {activeTab === 'overview' && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{
                    background: '#FFF',
                  }}
                />
              )}
              Обзор
            </button>
            <button
              onClick={() => setActiveTab('solutions')}
              className="px-6 py-3 font-medium transition-colors relative"
              style={{
                color: activeTab === 'solutions' ? '#FFF' : 'rgba(255, 255, 255, 0.72)',
              }}
            >
              {activeTab === 'solutions' && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{
                    background: '#FFF',
                  }}
                />
              )}
              Решения
            </button>
            <button
              onClick={() => setActiveTab('competitions')}
              className="px-6 py-3 font-medium transition-colors relative"
              style={{
                color: activeTab === 'competitions' ? '#FFF' : 'rgba(255, 255, 255, 0.72)',
              }}
            >
              {activeTab === 'competitions' && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{
                    background: '#FFF',
                  }}
                />
              )}
              Competitions
            </button>
          </div>

          {/* Search и фильтры */}
          <div 
            className="rounded-xl p-6 mb-6"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative flex-1 min-w-[250px]">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                  <Input
                    type="text"
                    placeholder="Search по названию или тегам..."
                    value={filters.search}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, search: e.target.value }))
                    }
                    className="pl-10 w-full"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#FFF',
                    }}
                  />
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="px-4 py-3 rounded-lg font-medium transition-all flex items-center gap-2"
                  style={{
                    backgroundColor: showFilters
                      ? 'rgba(255, 255, 255, 0.15)'
                      : 'rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = showFilters
                      ? 'rgba(255, 255, 255, 0.15)'
                      : 'rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <Filter className="w-4 h-4" />
                  <span>Filterы</span>
                  {hasActiveFilters && (
                    <span
                      className="ml-1 px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        color: '#FFF',
                      }}
                    >
                      {filters.tags.length + filters.workTypes.length + filters.ownership.length}
                    </span>
                  )}
                </button>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="px-4 py-3 rounded-lg font-medium transition-all flex items-center gap-1"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      color: 'rgba(255, 255, 255, 0.72)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    }}
                  >
                    <X className="w-4 h-4" />
                    <span>Сбросить</span>
                  </button>
                )}
              </div>

              {/* Панель фильтров */}
              {showFilters && (
                <div className="space-y-6 pt-4" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  {/* Заголовок с кнопкой закрытия */}
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Filterы</h3>
                    <button
                      type="button"
                      onClick={() => setShowFilters(false)}
                      className="p-1 rounded-full transition-colors"
                      style={{
                        color: 'rgba(255, 255, 255, 0.72)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      }}
                      aria-label="Close фильтры"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Тип работы */}
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                      <FileText className="w-4 h-4" />
                      ТИП РАБОТЫ
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleWorkTypeToggle('competition')}
                        className="px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 border"
                        style={{
                          backgroundColor: filters.workTypes.includes('competition')
                            ? 'rgba(255, 255, 255, 0.1)'
                            : 'rgba(255, 255, 255, 0.05)',
                          color: filters.workTypes.includes('competition')
                            ? '#FFF'
                            : 'rgba(255, 255, 255, 0.72)',
                          borderColor: filters.workTypes.includes('competition')
                            ? 'rgba(255, 255, 255, 0.2)'
                            : 'rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        <Trophy className="w-4 h-4" />
                        Competitions
                      </button>
                      <button
                        type="button"
                        onClick={() => handleWorkTypeToggle('solution')}
                        className="px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 border"
                        style={{
                          backgroundColor: filters.workTypes.includes('solution')
                            ? 'rgba(255, 255, 255, 0.1)'
                            : 'rgba(255, 255, 255, 0.05)',
                          color: filters.workTypes.includes('solution')
                            ? '#FFF'
                            : 'rgba(255, 255, 255, 0.72)',
                          borderColor: filters.workTypes.includes('solution')
                            ? 'rgba(255, 255, 255, 0.2)'
                            : 'rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        <FileText className="w-4 h-4" />
                        Решения
                      </button>
                    </div>
                  </div>

                  {/* Владелец */}
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                      <User className="w-4 h-4" />
                      ВЛАДЕЛЕЦ
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleOwnershipToggle('own')}
                        className="px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 border"
                        style={{
                          backgroundColor: filters.ownership.includes('own')
                            ? 'rgba(255, 255, 255, 0.1)'
                            : 'rgba(255, 255, 255, 0.05)',
                          color: filters.ownership.includes('own')
                            ? '#FFF'
                            : 'rgba(255, 255, 255, 0.72)',
                          borderColor: filters.ownership.includes('own')
                            ? 'rgba(255, 255, 255, 0.2)'
                            : 'rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        <User className="w-4 h-4" />
                        Сделано вами
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOwnershipToggle('collaboration')}
                        className="px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 border"
                        style={{
                          backgroundColor: filters.ownership.includes('collaboration')
                            ? 'rgba(255, 255, 255, 0.1)'
                            : 'rgba(255, 255, 255, 0.05)',
                          color: filters.ownership.includes('collaboration')
                            ? '#FFF'
                            : 'rgba(255, 255, 255, 0.72)',
                          borderColor: filters.ownership.includes('collaboration')
                            ? 'rgba(255, 255, 255, 0.2)'
                            : 'rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        <Users className="w-4 h-4" />
                        Сделано совместно
                      </button>
                    </div>
                  </div>

                  {/* Теги */}
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                      <Filter className="w-4 h-4" />
                      ТЕГИ
                    </h4>
                    {allTags.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {allTags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleTagToggle(tag)}
                            className="px-3 py-1.5 rounded-md text-sm font-normal transition-colors border"
                            style={{
                              backgroundColor: filters.tags.includes(tag)
                                ? 'rgba(255, 255, 255, 0.1)'
                                : 'rgba(255, 255, 255, 0.05)',
                              color: filters.tags.includes(tag)
                                ? '#FFF'
                                : 'rgba(255, 255, 255, 0.72)',
                              borderColor: filters.tags.includes(tag)
                                ? 'rgba(255, 255, 255, 0.2)'
                                : 'rgba(255, 255, 255, 0.1)',
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Нет доступных тегов</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Контент табов */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Competitions */}
              <div
                className="rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center gap-2 mb-6">
                  <Trophy className="w-6 h-6" style={{ color: '#FFF' }} />
                  <h2 className="text-2xl font-semibold" style={{ color: '#FFF' }}>Competitions</h2>
                </div>
                
                {filteredCompetitions.length > 0 ? (
                  <div className="space-y-4">
                    {filteredCompetitions.map((comp) => (
                      <div
                        key={comp.id}
                        className="p-4 rounded-lg border transition-colors cursor-pointer"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.03)',
                          borderColor: 'rgba(255, 255, 255, 0.1)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
                        }}
                        onClick={() => router.push(`/competitions/${comp.id}`)}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h3 className="font-semibold mb-2 text-lg" style={{ color: '#FFF' }}>{comp.title}</h3>
                            <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>Присоединился: {formatDate(comp.joinedAt)}</span>
                              </div>
                              {comp.rank && (
                                <div className="flex items-center gap-1">
                                  <Award className="w-4 h-4" />
                                  <span>Место: #{comp.rank}</span>
                                </div>
                              )}
                              {comp.score !== undefined && (
                                <div className="flex items-center gap-1">
                                  <TrendingUp className="w-4 h-4" />
                                  <span className="font-semibold text-gradient">Счёт: {comp.score}</span>
                                </div>
                              )}
                            </div>
                            {/* Теги */}
                            {comp.tags.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-2">
                                {comp.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2 py-1 rounded-md text-xs font-medium"
                                    style={{
                                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                      color: 'rgba(255, 255, 255, 0.72)',
                                    }}
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                            {/* Владелец */}
                            <div className="flex items-center gap-1 mt-2 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                              {comp.ownership === 'own' ? (
                                <>
                                  <User className="w-3 h-3" />
                                  <span>Сделано вами</span>
                                </>
                              ) : (
                                <>
                                  <Users className="w-3 h-3" />
                                  <span>Сделано совместно</span>
                                </>
                              )}
                            </div>
                          </div>
                          <span
                            className="ml-4 flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium"
                            style={{
                              backgroundColor:
                                comp.status === 'active'
                                  ? 'rgba(128, 31, 219, 0.2)'
                                  : comp.status === 'completed'
                                  ? 'rgba(128, 31, 219, 0.2)'
                                  : 'rgba(234, 179, 8, 0.2)',
                              color: '#FFF',
                            }}
                          >
                            {comp.status === 'active'
                              ? 'Активно'
                              : comp.status === 'completed'
                              ? 'Завершено'
                              : 'Ожидает'}
                          </span>
                        </div>
                        {comp.status === 'active' && comp.progress !== undefined && (
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-xs mb-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                              <span>Прогресс</span>
                              <span>{comp.progress}%</span>
                            </div>
                            <div className="w-full rounded-full h-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                              <div
                                className="h-2 rounded-full transition-all"
                                style={{
                                  width: `${comp.progress}%`,
                                  background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : competitions.length === 0 ? (
                  <div className="text-center py-12">
                    <Trophy className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.4)' }} />
                    <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Вы еще не участвовали ни в одном соревновании</p>
                    <button
                      className="mt-4 px-6 py-3 rounded-lg font-medium transition-all"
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
                      onClick={() => router.push('/competitions')}
                    >
                      Посмотреть соревнования
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Trophy className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.4)' }} />
                    <p className="mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Competitions не найдены</p>
                    <p className="text-sm mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                      Попробуйте изменить параметры поиска или фильтры
                    </p>
                    {hasActiveFilters && (
                      <button
                        className="px-4 py-2 rounded-lg font-medium transition-all"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                        }}
                        onClick={clearFilters}
                      >
                        Сбросить фильтры
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Решения */}
              <div
                className="rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center gap-2 mb-6">
                  <FileText className="w-6 h-6" style={{ color: '#FFF' }} />
                  <h2 className="text-2xl font-semibold" style={{ color: '#FFF' }}>Отправленные решения</h2>
                </div>
                
                {filteredSolutions.length > 0 ? (
                  <div className="space-y-4">
                    {filteredSolutions.map((solution) => (
                      <div
                        key={solution.id}
                        className="p-4 rounded-lg border transition-colors cursor-pointer"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.03)',
                          borderColor: 'rgba(255, 255, 255, 0.1)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
                        }}
                        onClick={() => router.push(`/competitions/${solution.competitionId}`)}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold" style={{ color: '#FFF' }}>{solution.competitionTitle}</h3>
                              {solution.version && (
                                <span
                                  className="px-2 py-1 rounded-md text-xs font-medium"
                                  style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                    color: 'rgba(255, 255, 255, 0.72)',
                                  }}
                                >
                                  Версия {solution.version}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                <span>{formatDateTime(solution.submittedAt)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <TrendingUp className="w-4 h-4" />
                                <span className="font-semibold text-gradient">Счёт: {solution.score}</span>
                              </div>
                            </div>
                            {/* Теги */}
                            {solution.tags.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-2">
                                {solution.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2 py-1 rounded-md text-xs font-medium"
                                    style={{
                                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                      color: 'rgba(255, 255, 255, 0.72)',
                                    }}
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                            {/* Владелец */}
                            <div className="flex items-center gap-1 mt-2 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                              {solution.ownership === 'own' ? (
                                <>
                                  <User className="w-3 h-3" />
                                  <span>Сделано вами</span>
                                </>
                              ) : (
                                <>
                                  <Users className="w-3 h-3" />
                                  <span>Сделано совместно</span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            {solution.status === 'accepted' && (
                              <div className="flex items-center gap-1">
                                <CheckCircle2 className="w-5 h-5" style={{ color: '#801FDB' }} />
                                <span
                                  className="px-3 py-1 rounded-full text-xs font-medium"
                                  style={{
                                    backgroundColor: 'rgba(128, 31, 219, 0.2)',
                                    color: '#801FDB',
                                  }}
                                >
                                  Принято
                                </span>
                              </div>
                            )}
                            {solution.status === 'pending' && (
                              <span
                                className="px-3 py-1 rounded-full text-xs font-medium"
                                style={{
                                  backgroundColor: 'rgba(234, 179, 8, 0.2)',
                                  color: '#EAB308',
                                }}
                              >
                                На проверке
                              </span>
                            )}
                            {solution.status === 'rejected' && (
                              <span
                                className="px-3 py-1 rounded-full text-xs font-medium"
                                style={{
                                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                  color: 'rgba(255, 255, 255, 0.72)',
                                }}
                              >
                                Отклонено
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : solutions.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.4)' }} />
                    <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Вы еще не отправляли решений</p>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.4)' }} />
                    <p className="mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Решения не найдены</p>
                    <p className="text-sm mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                      Попробуйте изменить параметры поиска или фильтры
                    </p>
                    {hasActiveFilters && (
                      <button
                        className="px-4 py-2 rounded-lg font-medium transition-all"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                        }}
                        onClick={clearFilters}
                      >
                        Сбросить фильтры
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'solutions' && (
            <div
              className="rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-2 mb-6">
                <FileText className="w-6 h-6" style={{ color: '#FFF' }} />
                <h2 className="text-2xl font-semibold" style={{ color: '#FFF' }}>Отправленные решения</h2>
              </div>
              
              {filteredSolutions.length > 0 ? (
                <div className="space-y-4">
                  {filteredSolutions.map((solution) => (
                    <div
                      key={solution.id}
                      className="p-4 rounded-lg border transition-colors cursor-pointer"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
                      }}
                      onClick={() => router.push(`/competitions/${solution.competitionId}`)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold" style={{ color: '#FFF' }}>{solution.competitionTitle}</h3>
                            {solution.version && (
                              <span
                                className="px-2 py-1 rounded-md text-xs font-medium"
                                style={{
                                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                  color: 'rgba(255, 255, 255, 0.72)',
                                }}
                              >
                                Версия {solution.version}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{formatDateTime(solution.submittedAt)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <TrendingUp className="w-4 h-4" />
                              <span className="font-semibold text-gradient">Счёт: {solution.score}</span>
                            </div>
                          </div>
                          {/* Теги */}
                          {solution.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {solution.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-1 rounded-md text-xs font-medium"
                                  style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                    color: 'rgba(255, 255, 255, 0.72)',
                                  }}
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                          {/* Владелец */}
                          <div className="flex items-center gap-1 mt-2 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                            {solution.ownership === 'own' ? (
                              <>
                                <User className="w-3 h-3" />
                                <span>Сделано вами</span>
                              </>
                            ) : (
                              <>
                                <Users className="w-3 h-3" />
                                <span>Сделано совместно</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          {solution.status === 'accepted' && (
                            <div className="flex items-center gap-1">
                              <CheckCircle2 className="w-5 h-5" style={{ color: '#801FDB' }} />
                              <span
                                className="px-3 py-1 rounded-full text-xs font-medium"
                                style={{
                                  backgroundColor: 'rgba(128, 31, 219, 0.2)',
                                  color: '#801FDB',
                                }}
                              >
                                Принято
                              </span>
                            </div>
                          )}
                          {solution.status === 'pending' && (
                            <span
                              className="px-3 py-1 rounded-full text-xs font-medium"
                              style={{
                                backgroundColor: 'rgba(234, 179, 8, 0.2)',
                                color: '#EAB308',
                              }}
                            >
                              На проверке
                            </span>
                          )}
                          {solution.status === 'rejected' && (
                            <span
                              className="px-3 py-1 rounded-full text-xs font-medium"
                              style={{
                                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                color: 'rgba(255, 255, 255, 0.72)',
                              }}
                            >
                              Отклонено
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : solutions.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.4)' }} />
                  <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Вы еще не отправляли решений</p>
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.4)' }} />
                  <p className="mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Решения не найдены</p>
                  <p className="text-sm mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                    Попробуйте изменить параметры поиска или фильтры
                  </p>
                  {hasActiveFilters && (
                    <button
                      className="px-4 py-2 rounded-lg font-medium transition-all"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        color: '#FFF',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                      }}
                      onClick={clearFilters}
                    >
                      Сбросить фильтры
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'competitions' && (
            <div
              className="rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-2 mb-6">
                <Trophy className="w-6 h-6" style={{ color: '#FFF' }} />
                <h2 className="text-2xl font-semibold" style={{ color: '#FFF' }}>Competitions</h2>
              </div>
              
              {filteredCompetitions.length > 0 ? (
                <div className="space-y-4">
                  {filteredCompetitions.map((comp) => (
                    <div
                      key={comp.id}
                      className="p-4 rounded-lg border transition-colors cursor-pointer"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
                      }}
                      onClick={() => router.push(`/competitions/${comp.id}`)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold mb-2 text-lg" style={{ color: '#FFF' }}>{comp.title}</h3>
                          <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>Присоединился: {formatDate(comp.joinedAt)}</span>
                            </div>
                            {comp.rank && (
                              <div className="flex items-center gap-1">
                                <Award className="w-4 h-4" />
                                <span>Место: #{comp.rank}</span>
                              </div>
                            )}
                            {comp.score !== undefined && (
                              <div className="flex items-center gap-1">
                                <TrendingUp className="w-4 h-4" />
                                <span className="font-semibold text-gradient">Счёт: {comp.score}</span>
                              </div>
                            )}
                          </div>
                          {/* Теги */}
                          {comp.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {comp.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-1 rounded-md text-xs font-medium"
                                  style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                    color: 'rgba(255, 255, 255, 0.72)',
                                  }}
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                          {/* Владелец */}
                          <div className="flex items-center gap-1 mt-2 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                            {comp.ownership === 'own' ? (
                              <>
                                <User className="w-3 h-3" />
                                <span>Сделано вами</span>
                              </>
                            ) : (
                              <>
                                <Users className="w-3 h-3" />
                                <span>Сделано совместно</span>
                              </>
                            )}
                          </div>
                        </div>
                        <span
                          className="ml-4 flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor:
                              comp.status === 'active'
                                ? 'rgba(128, 31, 219, 0.2)'
                                : comp.status === 'completed'
                                ? 'rgba(128, 31, 219, 0.2)'
                                : 'rgba(234, 179, 8, 0.2)',
                            color: '#FFF',
                          }}
                        >
                          {comp.status === 'active'
                            ? 'Активно'
                            : comp.status === 'completed'
                            ? 'Завершено'
                            : 'Ожидает'}
                        </span>
                      </div>
                      {comp.status === 'active' && comp.progress !== undefined && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-xs mb-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                            <span>Прогресс</span>
                            <span>{comp.progress}%</span>
                          </div>
                          <div className="w-full rounded-full h-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                            <div
                              className="h-2 rounded-full transition-all"
                              style={{
                                width: `${comp.progress}%`,
                                background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : competitions.length === 0 ? (
                <div className="text-center py-12">
                  <Trophy className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.4)' }} />
                  <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Вы еще не участвовали ни в одном соревновании</p>
                  <button
                    className="mt-4 px-6 py-3 rounded-lg font-medium transition-all"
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
                    onClick={() => router.push('/competitions')}
                  >
                    Посмотреть соревнования
                  </button>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Trophy className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.4)' }} />
                  <p className="mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Competitions не найдены</p>
                  <p className="text-sm mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                    Попробуйте изменить параметры поиска или фильтры
                  </p>
                  {hasActiveFilters && (
                    <button
                      className="px-4 py-2 rounded-lg font-medium transition-all"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        color: '#FFF',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                      }}
                      onClick={clearFilters}
                    >
                      Сбросить фильтры
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
