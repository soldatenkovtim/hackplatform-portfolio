'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button, Card } from '@/shared/ui'
import { Scale, Users, Trophy, FileText, CheckCircle, Clock, ArrowLeft, Star, Award, ClipboardList, BarChart3, ChevronRight, Filter, X, Eye, Download, MessageSquare, Paperclip, ExternalLink, TrendingUp, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface JudgeStats {
  totalAssignedWorks: number
  evaluatedWorks: number
  pendingWorks: number
  averageScore: number
  totalCompetitions: number
  activeCompetitions: number
}

interface JudgeKPI {
  targetCompletionRate: number // Целевой процент закрытия работ (100% или 25%)
  currentCompletionRate: number // Текущий процент закрытия работ
  isPeakTime: boolean // Пиковое ли время
  peakTimeReason: string // Причина пикового времени
  worksToComplete: number // Сколько работ нужно закрыть для достижения цели
}

interface Competition {
  id: string
  title: string
  status: 'active' | 'completed' | 'upcoming'
  endDate: string
  totalWorks: number
  evaluatedWorks: number
  pendingWorks: number
  judgingStatus: 'pending' | 'in_progress' | 'completed'
}

interface WorkFile {
  id: string
  name: string
  size: number
  type: string
  url: string
}

interface WorkToEvaluate {
  id: string
  competitionId: string
  competitionTitle: string
  participantName: string
  participantUsername: string
  participantAvatar?: string
  submittedAt: string
  status: 'pending' | 'evaluated'
  score?: number
  feedback?: string
  // Детали работы
  title: string
  description: string
  comment?: string
  files: WorkFile[]
  repositoryUrl?: string
  demoUrl?: string
}

function JudgeDashboardPageContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [stats, setStats] = useState<JudgeStats | null>(null)
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [works, setWorks] = useState<WorkToEvaluate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAuthorized, setIsAuthorized] = useState(false)
  const initialized = useRef(false)
  const [selectedWork, setSelectedWork] = useState<WorkToEvaluate | null>(null)
  const [viewingWork, setViewingWork] = useState<WorkToEvaluate | null>(null)
  const [evaluationScore, setEvaluationScore] = useState<number>(0)
  const [evaluationFeedback, setEvaluationFeedback] = useState('')
  const [submittingEvaluation, setSubmittingEvaluation] = useState(false)
  const [selectedCompetition, setSelectedCompetition] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'competitions' | 'all_works'>('competitions')

  // Функция для загрузки реальных данных из API
  const loadSubmissionsFromAPI = async () => {
    try {
      const response = await fetch('/api/submissions')
      if (!response.ok) throw new Error('Failed to fetch submissions')
      
      const submissions = await response.json()
      
      // Преобразуем submissions в формат WorkToEvaluate
      const worksFromAPI: WorkToEvaluate[] = submissions.map((sub: any) => ({
        id: sub.id,
        competitionId: sub.competition_id,
        competitionTitle: sub.competition_title,
        participantName: sub.user_name || 'Участник',
        participantUsername: sub.user_email?.split('@')[0] || 'user',
        participantAvatar: undefined,
        submittedAt: sub.created_at,
        status: sub.status as 'pending' | 'evaluated',
        score: sub.score,
        feedback: sub.feedback,
        title: sub.title,
        description: sub.description,
        comment: sub.comment,
        files: sub.files || [],
        repositoryUrl: sub.repository_url,
        demoUrl: sub.demo_url,
      }))
      
      // Группируем работы по соревнованиям
      const competitionsMap = new Map<string, Competition>()
      worksFromAPI.forEach(work => {
        const existing = competitionsMap.get(work.competitionId)
        if (existing) {
          existing.totalWorks++
          if (work.status === 'evaluated') {
            existing.evaluatedWorks++
          } else {
            existing.pendingWorks++
          }
          // Обновляем статус оценки
          if (existing.pendingWorks === 0 && existing.totalWorks > 0) {
            existing.judgingStatus = 'completed'
          } else if (existing.evaluatedWorks > 0) {
            existing.judgingStatus = 'in_progress'
          }
        } else {
          competitionsMap.set(work.competitionId, {
            id: work.competitionId,
            title: work.competitionTitle,
            status: 'completed',
            endDate: new Date().toISOString(),
            totalWorks: 1,
            evaluatedWorks: work.status === 'evaluated' ? 1 : 0,
            pendingWorks: work.status === 'pending' ? 1 : 0,
            judgingStatus: work.status === 'pending' ? 'pending' : 'in_progress',
          })
        }
      })
      
      const competitionsFromAPI = Array.from(competitionsMap.values())
      
      // Вычисляем статистику
      const totalWorks = worksFromAPI.length
      const evaluatedWorksCount = worksFromAPI.filter(w => w.status === 'evaluated').length
      const pendingWorksCount = worksFromAPI.filter(w => w.status === 'pending').length
      const scores = worksFromAPI.filter(w => w.score).map(w => w.score as number)
      const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0
      
      return {
        works: worksFromAPI,
        competitions: competitionsFromAPI,
        stats: {
          totalAssignedWorks: totalWorks,
          evaluatedWorks: evaluatedWorksCount,
          pendingWorks: pendingWorksCount,
          averageScore: avgScore,
          totalCompetitions: competitionsFromAPI.length,
          activeCompetitions: competitionsFromAPI.filter(c => c.judgingStatus !== 'completed').length,
        }
      }
    } catch (error) {
      console.error('Error loading submissions from API:', error)
      return null
    }
  }

  // Проверка авторизации и загрузка данных
  useEffect(() => {
    if (initialized.current) return
    
    if (status === 'loading') return
    
    if (status === 'unauthenticated') {
      initialized.current = true
      router.push('/judge/login')
      return
    }

    if (status === 'authenticated' && session?.user) {
      initialized.current = true
      
      const userRole = (session.user as any)?.role
      const userId = (session.user as any)?.id || session.user.email
      const userEmail = session.user.email
      
      const isJudge = userRole === 'judge' || userId === 'judge-1' || userEmail === 'judge@hackplatform.com'
      
      if (isJudge) {
        setIsAuthorized(true)
        
        // Пытаемся загрузить данные из API
        loadSubmissionsFromAPI().then(data => {
          if (data && data.works.length > 0) {
            // Используем данные из API
            setWorks(data.works)
            setCompetitions(data.competitions)
            setStats(data.stats)
          } else {
            // Fallback на моковые данные, если API недоступен или пуст
            const now = new Date()
            const nearDeadline = new Date(now.getTime() + 24 * 60 * 60 * 1000)
            const recentDeadline = new Date(now.getTime() - 12 * 60 * 60 * 1000)
            
            setStats({
              totalAssignedWorks: 0,
              evaluatedWorks: 0,
              pendingWorks: 0,
              averageScore: 0,
              totalCompetitions: 0,
              activeCompetitions: 0,
            })
            
            setCompetitions([])
            setWorks([])
          }
          setLoading(false)
        })
      } else {
        router.push('/')
      }
    }
  }, [status, session, router])

  // Автоматическое открытие работы по параметрам competitionId и workId из URL
  useEffect(() => {
    if (!loading && works.length > 0 && competitions.length > 0) {
      const competitionId = searchParams?.get('competitionId')
      const workId = searchParams?.get('workId')
      
      if (competitionId && workId) {
        // Проверяем, что соревнование существует
        const competition = competitions.find(c => c.id === competitionId)
        const work = works.find(w => w.id === workId && w.competitionId === competitionId)
        
        if (competition && work) {
          // Выбираем соревнование
          setSelectedCompetition(competitionId)
          // Переключаемся на вкладку "Все работы"
          setActiveTab('all_works')
          // Небольшая задержка для корректного отображения, затем открываем модальное окно просмотра работы
          setTimeout(() => {
            setViewingWork(work)
            // Убираем параметры из URL после открытия
            router.replace('/judge/dashboard', { scroll: false })
          }, 100)
        }
      } else if (workId) {
        // Если только workId, ищем работу и открываем её
        const work = works.find(w => w.id === workId)
        if (work) {
          setSelectedCompetition(work.competitionId)
          setActiveTab('all_works')
          setTimeout(() => {
            setViewingWork(work)
            router.replace('/judge/dashboard', { scroll: false })
          }, 100)
        }
      }
    }
  }, [loading, works, competitions, searchParams, router])

  const handleViewWork = (work: WorkToEvaluate) => {
    setViewingWork(work)
  }

  const handleEvaluateWork = (work: WorkToEvaluate) => {
    setSelectedWork(work)
    setEvaluationScore(work.score || 0)
    setEvaluationFeedback(work.feedback || '')
    setViewingWork(null)
  }

  const handleSubmitEvaluation = async () => {
    if (!selectedWork) return
    
    setSubmittingEvaluation(true)
    
    try {
      // Отправляем оценку в API
      const response = await fetch(`/api/submissions/${selectedWork.id}/evaluate`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          score: evaluationScore,
          feedback: evaluationFeedback,
        }),
      })
      
      if (!response.ok) {
        throw new Error('Error при сохранении оценки')
      }
      
      // Обновляем локальное состояние работ
      setWorks(prevWorks => 
        prevWorks.map(w => 
          w.id === selectedWork.id 
            ? { ...w, status: 'evaluated' as const, score: evaluationScore, feedback: evaluationFeedback }
            : w
        )
      )
      
      // Обновляем статистику соревнования
      if (selectedWork.status === 'pending') {
        setCompetitions(prevComps =>
          prevComps.map(c =>
            c.id === selectedWork.competitionId
              ? { 
                  ...c, 
                  evaluatedWorks: c.evaluatedWorks + 1, 
                  pendingWorks: c.pendingWorks - 1,
                  judgingStatus: c.pendingWorks - 1 === 0 ? 'completed' : 'in_progress'
                }
              : c
          )
        )
      }
      
      // Обновляем общую статистику
      if (stats && selectedWork.status === 'pending') {
        setStats({
          ...stats,
          evaluatedWorks: stats.evaluatedWorks + 1,
          pendingWorks: stats.pendingWorks - 1,
        })
      }
      
      setSelectedWork(null)
      setEvaluationScore(0)
      setEvaluationFeedback('')
    } catch (error) {
      console.error('Error submitting evaluation:', error)
      setError('Error при сохранении оценки. Попробуйте позже.')
    } finally {
      setSubmittingEvaluation(false)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  // Определение пикового времени
  // Пиковое время = когда дедлайн соревнования близок (последние 48 часов) или только что завершился (первые 72 часа после дедлайна)
  const isPeakTime = (competitions: Competition[]): { isPeak: boolean; reason: string } => {
    const now = new Date()
    const peakWindowBefore = 48 * 60 * 60 * 1000 // 48 часов до дедлайна
    const peakWindowAfter = 72 * 60 * 60 * 1000 // 72 часа после дедлайна

    const peakCompetitions: Array<{ comp: Competition; timeLeft: number; timeAgo: number }> = []

    for (const comp of competitions) {
      if (comp.status === 'completed' || comp.status === 'active') {
        const endDate = new Date(comp.endDate)
        const timeUntilDeadline = endDate.getTime() - now.getTime()
        const timeSinceDeadline = now.getTime() - endDate.getTime()

        // Пиковое время: последние 48 часов до дедлайна или первые 72 часа после
        if (
          (timeUntilDeadline > 0 && timeUntilDeadline <= peakWindowBefore) ||
          (timeSinceDeadline > 0 && timeSinceDeadline <= peakWindowAfter)
        ) {
          peakCompetitions.push({ comp, timeLeft: timeUntilDeadline, timeAgo: timeSinceDeadline })
        }
      }
    }

    if (peakCompetitions.length === 0) {
      return { isPeak: false, reason: 'Обычное время' }
    }

    // Находим самое близкое пиковое соревнование
    const closestPeak = peakCompetitions.reduce((closest, current) => {
      const currentTime = current.timeLeft > 0 ? current.timeLeft : current.timeAgo
      const closestTime = closest.timeLeft > 0 ? closest.timeLeft : closest.timeAgo
      return currentTime < closestTime ? current : closest
    })

    const compName = closestPeak.comp.title.length > 30 
      ? closestPeak.comp.title.substring(0, 30) + '...' 
      : closestPeak.comp.title

    if (closestPeak.timeLeft > 0) {
      const hoursLeft = Math.floor(closestPeak.timeLeft / (60 * 60 * 1000))
      const minutesLeft = Math.floor((closestPeak.timeLeft % (60 * 60 * 1000)) / (60 * 1000))
      return {
        isPeak: true,
        reason: `Дедлайн "${compName}" через ${hoursLeft} ч. ${minutesLeft} мин.`
      }
    } else {
      const hoursAgo = Math.floor(closestPeak.timeAgo / (60 * 60 * 1000))
      const minutesAgo = Math.floor((closestPeak.timeAgo % (60 * 60 * 1000)) / (60 * 1000))
      return {
        isPeak: true,
        reason: `Дедлайн "${compName}" завершился ${hoursAgo} ч. ${minutesAgo} мин. назад`
      }
    }
  }

  // Расчет KPI для судьи
  const calculateJudgeKPI = (stats: JudgeStats | null, competitions: Competition[]): JudgeKPI | null => {
    if (!stats || stats.totalAssignedWorks === 0) return null

    const peakTimeInfo = isPeakTime(competitions)
    const targetCompletionRate = peakTimeInfo.isPeak ? 25 : 100 // 25% в пиковое время, 100% в непиковое
    const currentCompletionRate = (stats.evaluatedWorks / stats.totalAssignedWorks) * 100
    const targetWorks = Math.ceil((stats.totalAssignedWorks * targetCompletionRate) / 100)
    const worksToComplete = Math.max(0, targetWorks - stats.evaluatedWorks)

    return {
      targetCompletionRate,
      currentCompletionRate,
      isPeakTime: peakTimeInfo.isPeak,
      peakTimeReason: peakTimeInfo.reason,
      worksToComplete,
    }
  }

  const getFileIcon = (type: string) => {
    if (type.includes('python') || type.includes('javascript')) return '🐍'
    if (type.includes('pdf')) return '📄'
    if (type.includes('image')) return '🖼️'
    if (type.includes('spreadsheet') || type.includes('excel') || type.includes('csv')) return '📊'
    if (type.includes('zip') || type.includes('archive')) return '📦'
    if (type.includes('notebook') || type.includes('ipynb')) return '📓'
    return '📎'
  }

  const getJudgingStatusBadge = (status: Competition['judgingStatus'], pendingWorks: number) => {
    switch (status) {
      case 'completed':
        return (
          <span 
            className="px-2 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              color: '#10B981',
              border: '1px solid rgba(16, 185, 129, 0.2)',
            }}
          >
            Оценено
          </span>
        )
      case 'in_progress':
        return (
          <span 
            className="px-2 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: 'rgba(234, 179, 8, 0.1)',
              color: '#EAB308',
              border: '1px solid rgba(234, 179, 8, 0.2)',
            }}
          >
            В процессе ({pendingWorks} осталось)
          </span>
        )
      case 'pending':
        return (
          <span 
            className="px-2 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: 'rgba(249, 115, 22, 0.1)',
              color: '#F97316',
              border: '1px solid rgba(249, 115, 22, 0.2)',
            }}
          >
            Ожидает оценки ({pendingWorks})
          </span>
        )
    }
  }

  const getCompetitionStatusBadge = (status: Competition['status']) => {
    switch (status) {
      case 'completed':
        return (
          <span 
            className="px-2 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: 'rgba(255, 255, 255, 0.72)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            Завершён
          </span>
        )
      case 'active':
        return (
          <span 
            className="px-2 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              color: '#3B82F6',
              border: '1px solid rgba(59, 130, 246, 0.2)',
            }}
          >
            Активный
          </span>
        )
      case 'upcoming':
        return (
          <span 
            className="px-2 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: 'rgba(168, 85, 247, 0.1)',
              color: '#A855F7',
              border: '1px solid rgba(168, 85, 247, 0.2)',
            }}
          >
            Скоро
          </span>
        )
    }
  }

  if (status === 'loading' || !isAuthorized || loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  // Filterация работ по выбранному соревнованию
  const filteredWorks = selectedCompetition 
    ? works.filter(w => w.competitionId === selectedCompetition)
    : works

  const pendingWorks = filteredWorks.filter(w => w.status === 'pending')
  const evaluatedWorks = filteredWorks.filter(w => w.status === 'evaluated')

  // Competitions ожидающие оценки (завершённые, но не полностью оценённые)
  const competitionsAwaitingJudging = competitions.filter(
    c => c.status === 'completed' && c.judgingStatus !== 'completed'
  )

  const selectedCompetitionData = selectedCompetition 
    ? competitions.find(c => c.id === selectedCompetition) 
    : null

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
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Link href="/profile">
              <Button 
                variant="secondary" 
                className="flex items-center gap-2"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#FFF',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                В профиль
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div>
                <h1 
                  className={`${interTight.className} text-3xl font-normal`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  Панель судьи
                </h1>
                <p 
                  className="text-sm"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  {session?.user?.name || 'Судья'}
                </p>
              </div>
            </div>
          </div>
        </div>
        <p 
          className="text-base"
          style={{ color: 'rgba(255, 255, 255, 0.72)' }}
        >
          Оценка работ участников соревнований
        </p>
      </div>

      {error && (
        <div 
          className="px-4 py-3 rounded mb-6"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#EF4444',
          }}
        >
          {error}
        </div>
      )}

      {/* KPI для судьи */}
      {stats && (() => {
        const kpi = calculateJudgeKPI(stats, competitions)
        if (!kpi) return null

        const progressPercentage = Math.min(100, (kpi.currentCompletionRate / kpi.targetCompletionRate) * 100)
        const isOnTrack = kpi.currentCompletionRate >= kpi.targetCompletionRate

        return (
          <div 
            className="mb-8 p-6 rounded-xl"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div 
                  className="p-3 rounded-full"
                  style={{
                    backgroundColor: kpi.isPeakTime ? 'rgba(168, 85, 247, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                  }}
                >
                  <BarChart3 
                    className="w-6 h-6" 
                    style={{ color: kpi.isPeakTime ? '#A855F7' : '#10B981' }} 
                  />
                </div>
                <div>
                  <h2 
                    className={`${interTight.className} text-xl font-normal`}
                    style={{
                      color: '#FFF',
                      fontFamily: 'Inter Tight, sans-serif',
                    }}
                  >
                    KPI Судьи
                  </h2>
                  <p 
                    className="text-sm"
                    style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                  >
                    {kpi.isPeakTime ? 'Пиковое время' : 'Непиковое время'}
                  </p>
                </div>
              </div>
              {kpi.isPeakTime && (
                <div 
                  className="flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium"
                  style={{
                    backgroundColor: 'rgba(168, 85, 247, 0.1)',
                    color: '#A855F7',
                    border: '1px solid rgba(168, 85, 247, 0.2)',
                  }}
                >
                  <AlertCircle className="w-4 h-4" />
                  Пиковое время
                </div>
              )}
            </div>

            {/* Информация о пиковом времени */}
            {kpi.isPeakTime && (
              <div 
                className="mb-4 p-3 rounded-lg"
                style={{
                  backgroundColor: 'rgba(168, 85, 247, 0.05)',
                  border: '1px solid rgba(168, 85, 247, 0.2)',
                }}
              >
                <p 
                  className="text-sm"
                  style={{ color: '#A855F7' }}
                >
                  <strong>Причина:</strong> {kpi.peakTimeReason}
                </p>
                <p 
                  className="text-xs mt-1"
                  style={{ color: 'rgba(168, 85, 247, 0.8)' }}
                >
                  В пиковое время целевой показатель снижен до 25% для равномерной нагрузки
                </p>
              </div>
            )}

            {/* Прогресс-бар */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span 
                    className="text-sm font-medium"
                    style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                  >
                    Прогресс оценки работ
                  </span>
                  {isOnTrack && (
                    <span 
                      className="px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1"
                      style={{
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        color: '#10B981',
                        border: '1px solid rgba(16, 185, 129, 0.2)',
                      }}
                    >
                      <CheckCircle className="w-3 h-3" />
                      Цель достигнута
                    </span>
                  )}
                </div>
                <span 
                  className="text-sm font-bold"
                  style={{ color: '#FFF' }}
                >
                  {kpi.currentCompletionRate.toFixed(1)}% / {kpi.targetCompletionRate}%
                </span>
              </div>
              
              {/* Внешний прогресс-бар (целевой показатель) */}
              <div 
                className="w-full rounded-full h-4 mb-2 relative overflow-hidden"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
              >
                <div
                  className="h-4 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${kpi.targetCompletionRate}%`,
                    backgroundColor: kpi.isPeakTime ? '#F97316' : '#10B981',
                  }}
                />
                {/* Текущий прогресс поверх целевого */}
                <div
                  className="absolute top-0 h-4 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${Math.min(100, kpi.currentCompletionRate)}%`,
                    backgroundColor: isOnTrack ? '#10B981' : '#A78BFA',
                  }}
                />
              </div>

              {/* Детальная статистика */}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div 
                  className="p-3 rounded-lg"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <p 
                    className="text-xs mb-1"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    Оценено работ
                  </p>
                  <p 
                    className="text-2xl font-bold"
                    style={{ color: '#FFF' }}
                  >
                    {stats.evaluatedWorks}
                  </p>
                  <p 
                    className="text-xs"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    из {stats.totalAssignedWorks}
                  </p>
                </div>
                <div 
                  className="p-3 rounded-lg"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <p 
                    className="text-xs mb-1"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    {isOnTrack ? 'Осталось до цели' : 'Нужно оценить'}
                  </p>
                  <p 
                    className="text-2xl font-bold"
                    style={{ color: isOnTrack ? '#10B981' : '#F97316' }}
                  >
                    {kpi.worksToComplete}
                  </p>
                  <p 
                    className="text-xs"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    работ(ы)
                  </p>
                </div>
              </div>

              {/* Индикатор выполнения цели */}
              <div 
                className="mt-4 pt-4"
                style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}
              >
                <div className="flex items-center justify-between">
                  <span 
                    className="text-sm"
                    style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                  >
                    Выполнение цели: <strong style={{ color: '#FFF' }}>{progressPercentage.toFixed(1)}%</strong>
                  </span>
                  {isOnTrack ? (
                    <span 
                      className="flex items-center gap-1 text-sm font-medium"
                      style={{ color: '#10B981' }}
                    >
                      <TrendingUp className="w-4 h-4" />
                      Отлично!
                    </span>
                  ) : (
                    <span 
                      className="flex items-center gap-1 text-sm font-medium"
                      style={{ color: '#F97316' }}
                    >
                      <Clock className="w-4 h-4" />
                      В процессе
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Статистика */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div 
            className="p-6 rounded-xl"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm mb-1"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Назначено работ
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: '#FFF' }}
                >
                  {stats.totalAssignedWorks}
                </p>
              </div>
              <div 
                className="p-3 rounded-full"
                style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}
              >
                <FileText className="w-6 h-6" style={{ color: '#F59E0B' }} />
              </div>
            </div>
          </div>

          <div 
            className="p-6 rounded-xl"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm mb-1"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Оценено
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: '#10B981' }}
                >
                  {stats.evaluatedWorks}
                </p>
              </div>
              <div 
                className="p-3 rounded-full"
                style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}
              >
                <CheckCircle className="w-6 h-6" style={{ color: '#10B981' }} />
              </div>
            </div>
          </div>

          <div 
            className="p-6 rounded-xl"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm mb-1"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Ожидает оценки
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: '#F97316' }}
                >
                  {stats.pendingWorks}
                </p>
              </div>
              <div 
                className="p-3 rounded-full"
                style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)' }}
              >
                <Clock className="w-6 h-6" style={{ color: '#F97316' }} />
              </div>
            </div>
          </div>

          <div 
            className="p-6 rounded-xl"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm mb-1"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Средняя оценка
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: '#A78BFA' }}
                >
                  {stats.averageScore.toFixed(1)}
                </p>
              </div>
              <div 
                className="p-3 rounded-full"
                style={{ backgroundColor: 'rgba(96, 165, 250, 0.1)' }}
              >
                <Star className="w-6 h-6" style={{ color: '#A78BFA' }} />
              </div>
            </div>
          </div>

          <div 
            className="p-6 rounded-xl"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm mb-1"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Всего соревнований
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: '#FFF' }}
                >
                  {stats.totalCompetitions}
                </p>
              </div>
              <div 
                className="p-3 rounded-full"
                style={{ backgroundColor: 'rgba(168, 85, 247, 0.1)' }}
              >
                <Trophy className="w-6 h-6" style={{ color: '#A855F7' }} />
              </div>
            </div>
          </div>

          <div 
            className="p-6 rounded-xl"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p 
                  className="text-sm mb-1"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Ожидают оценки
                </p>
                <p 
                  className="text-3xl font-bold"
                  style={{ color: '#F97316' }}
                >
                  {competitionsAwaitingJudging.length}
                </p>
              </div>
              <div 
                className="p-3 rounded-full"
                style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)' }}
              >
                <Award className="w-6 h-6" style={{ color: '#F97316' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Табы */}
      <div 
        className="flex mb-6"
        style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}
      >
        <button
          onClick={() => {
            setActiveTab('competitions')
            setSelectedCompetition(null)
          }}
          className={`px-6 py-3 text-sm font-medium transition-colors relative ${
            activeTab === 'competitions' ? 'border-b-2' : ''
          }`}
          style={
            activeTab === 'competitions'
              ? { borderColor: '#F59E0B', color: '#FFF' }
              : { color: 'rgba(255, 255, 255, 0.6)' }
          }
          onMouseEnter={(e) => {
            if (activeTab !== 'competitions') {
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.9)'
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'competitions') {
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'
            }
          }}
        >
          <Trophy className="w-4 h-4 inline mr-2" />
          Турниры
          {competitionsAwaitingJudging.length > 0 && (
            <span 
              className="ml-2 px-2 py-0.5 rounded-full text-xs"
              style={{
                backgroundColor: 'rgba(249, 115, 22, 0.1)',
                color: '#F97316',
                border: '1px solid rgba(249, 115, 22, 0.2)',
              }}
            >
              {competitionsAwaitingJudging.length}
            </span>
          )}
        </button>
        <button
          onClick={() => {
            setActiveTab('all_works')
            setSelectedCompetition(null)
          }}
          className={`px-6 py-3 text-sm font-medium transition-colors relative ${
            activeTab === 'all_works' ? 'border-b-2' : ''
          }`}
          style={
            activeTab === 'all_works'
              ? { borderColor: '#F59E0B', color: '#FFF' }
              : { color: 'rgba(255, 255, 255, 0.6)' }
          }
          onMouseEnter={(e) => {
            if (activeTab !== 'all_works') {
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.9)'
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'all_works') {
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'
            }
          }}
        >
          <ClipboardList className="w-4 h-4 inline mr-2" />
          Все работы
        </button>
      </div>

      {/* Контент табов */}
      {activeTab === 'competitions' && !selectedCompetition && (
        <>
          {/* Турниры ожидающие оценки */}
          <div className="mb-8">
            <h2 
              className={`${interTight.className} text-2xl font-normal mb-4 flex items-center gap-2`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
              }}
            >
              <img src="/new-icons/pending-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
              Турниры ожидающие оценки ({competitionsAwaitingJudging.length})
            </h2>
            {competitionsAwaitingJudging.length === 0 ? (
              <div 
                className="p-8 text-center rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <CheckCircle className="w-12 h-12 mx-auto mb-4" style={{ color: '#10B981' }} />
                <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Все турниры оценены!</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {competitionsAwaitingJudging.map((comp) => (
                  <div 
                    key={comp.id} 
                    className="p-6 rounded-xl transition-all cursor-pointer"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderLeft: '4px solid #F97316',
                    }}
                    onClick={() => setSelectedCompetition(comp.id)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 
                            className={`${interTight.className} text-xl font-normal`}
                            style={{
                              color: '#FFF',
                              fontFamily: 'Inter Tight, sans-serif',
                            }}
                          >
                            {comp.title}
                          </h3>
                          {getCompetitionStatusBadge(comp.status)}
                          {getJudgingStatusBadge(comp.judgingStatus, comp.pendingWorks)}
                        </div>
                        <p 
                          className="text-sm mb-3"
                          style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                        >
                          Завершён: {formatDate(comp.endDate)}
                        </p>
                        <div className="flex items-center gap-6 text-sm">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                            <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                              Всего работ: <strong style={{ color: '#FFF' }}>{comp.totalWorks}</strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" style={{ color: '#10B981' }} />
                            <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                              Оценено: <strong style={{ color: '#10B981' }}>{comp.evaluatedWorks}</strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" style={{ color: '#F97316' }} />
                            <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                              Ожидает: <strong style={{ color: '#F97316' }}>{comp.pendingWorks}</strong>
                            </span>
                          </div>
                        </div>
                        {/* Прогресс бар */}
                        <div className="mt-4">
                          <div 
                            className="w-full rounded-full h-2"
                            style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                          >
                            <div 
                              className="h-2 rounded-full transition-all"
                              style={{ 
                                width: `${(comp.evaluatedWorks / comp.totalWorks) * 100}%`,
                                backgroundColor: '#10B981',
                              }}
                            />
                          </div>
                          <p 
                            className="text-xs mt-1"
                            style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                          >
                            {Math.round((comp.evaluatedWorks / comp.totalWorks) * 100)}% оценено
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant="primary" 
                        className="flex items-center gap-2 ml-4"
                        style={{
                          background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                          color: '#FFF',
                          border: 'none',
                        }}
                      >
                        Оценить работы
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Все турниры */}
          <div className="mb-8">
            <h2 
              className={`${interTight.className} text-2xl font-normal mb-4 flex items-center gap-2`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
              }}
            >
              <img src="/new-icons/trophy-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
              Все турниры ({competitions.length})
            </h2>
            <div className="grid gap-4">
              {competitions.map((comp) => (
                <div 
                  key={comp.id} 
                  className="p-6 rounded-xl transition-all cursor-pointer"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderLeft: `4px solid ${
                      comp.judgingStatus === 'completed' ? '#10B981' : 
                      comp.judgingStatus === 'in_progress' ? '#EAB308' :
                      'rgba(255, 255, 255, 0.3)'
                    }`,
                  }}
                  onClick={() => setSelectedCompetition(comp.id)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 
                          className={`${interTight.className} text-lg font-normal`}
                          style={{
                            color: '#FFF',
                            fontFamily: 'Inter Tight, sans-serif',
                          }}
                        >
                          {comp.title}
                        </h3>
                        {getCompetitionStatusBadge(comp.status)}
                        {getJudgingStatusBadge(comp.judgingStatus, comp.pendingWorks)}
                      </div>
                      <p 
                        className="text-sm"
                        style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                      >
                        {comp.status === 'completed' ? 'Завершён' : comp.status === 'active' ? 'Активен до' : 'Начнётся'}: {formatDate(comp.endDate)}
                      </p>
                      <div 
                        className="flex items-center gap-4 mt-2 text-sm"
                        style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                      >
                        <span>Работ: {comp.totalWorks}</span>
                        <span style={{ color: '#10B981' }}>Оценено: {comp.evaluatedWorks}</span>
                        <span style={{ color: '#F97316' }}>Ожидает: {comp.pendingWorks}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Работы выбранного турнира или все работы */}
      {(activeTab === 'all_works' || selectedCompetition) && (
        <>
          {/* Заголовок с фильтром */}
          {selectedCompetition && selectedCompetitionData && (
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSelectedCompetition(null)}
                  className="flex items-center gap-1"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back к турнирам
                </Button>
              </div>
              <div 
                className="p-4 rounded-xl"
                style={{
                  backgroundColor: 'rgba(245, 158, 11, 0.05)',
                  border: '1px solid rgba(245, 158, 11, 0.2)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 
                      className={`${interTight.className} text-xl font-normal`}
                      style={{
                        color: '#FFF',
                        fontFamily: 'Inter Tight, sans-serif',
                      }}
                    >
                      {selectedCompetitionData.title}
                    </h2>
                    <p 
                      className="text-sm"
                      style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                    >
                      Работ: {selectedCompetitionData.totalWorks} | 
                      Оценено: <span style={{ color: '#10B981', fontWeight: 500 }}>{selectedCompetitionData.evaluatedWorks}</span> | 
                      Ожидает: <span style={{ color: '#F97316', fontWeight: 500 }}>{selectedCompetitionData.pendingWorks}</span>
                    </p>
                  </div>
                  {getJudgingStatusBadge(selectedCompetitionData.judgingStatus, selectedCompetitionData.pendingWorks)}
                </div>
              </div>
            </div>
          )}

          {/* Работы ожидающие оценки */}
          <div className="mb-8">
            <h2 
              className={`${interTight.className} text-2xl font-normal mb-4 flex items-center gap-2`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
              }}
            >
              <img src="/new-icons/pending-icon.png" alt="" className="w-16 h-16 object-contain" style={{ mixBlendMode: 'lighten' }} />
              Ожидают оценки ({pendingWorks.length})
            </h2>
            {pendingWorks.length === 0 ? (
              <div 
                className="p-8 text-center rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <CheckCircle className="w-12 h-12 mx-auto mb-4" style={{ color: '#10B981' }} />
                <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  {selectedCompetition ? 'Все работы этого турнира оценены!' : 'Все работы оценены!'}
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {pendingWorks.map((work) => (
                  <div 
                    key={work.id} 
                    className="p-6 rounded-xl"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderLeft: '4px solid #F97316',
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 
                          className="text-md font-medium mb-2"
                          style={{ color: '#FFF' }}
                        >
                          {work.title}
                        </h4>
                        {!selectedCompetition && (
                          <p 
                            className="mb-2"
                            style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                          >
                            {work.competitionTitle}
                          </p>
                        )}
                        <p 
                          className="text-sm mb-2"
                          style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                        >
                          Отправлено: {formatDateTime(work.submittedAt)}
                        </p>
                        <div 
                          className="flex items-center gap-2 text-sm"
                          style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                        >
                          <Paperclip className="w-4 h-4" />
                          <span>{work.files.length} файл(ов)</span>
                          {work.comment && (
                            <>
                              <MessageSquare className="w-4 h-4 ml-2" />
                              <span>Есть комментарий</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="secondary" 
                          className="flex items-center gap-2"
                          onClick={() => handleViewWork(work)}
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            color: '#FFF',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          }}
                        >
                          <Eye className="w-4 h-4" />
                          Просмотр
                        </Button>
                        <Button 
                          variant="primary" 
                          className="flex items-center gap-2"
                          onClick={() => handleEvaluateWork(work)}
                          style={{
                            background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                            color: '#FFF',
                            border: 'none',
                          }}
                        >
                          <Scale className="w-4 h-4" />
                          Оценить
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Оцененные работы */}
          <div className="mb-8">
            <h2 
              className={`${interTight.className} text-2xl font-normal mb-4 flex items-center gap-2`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
              }}
            >
              <img src="/new-icons/checkmark-icon.png" alt="" className="w-16 h-16 object-contain" style={{ mixBlendMode: 'lighten' }} />
              Оцененные работы ({evaluatedWorks.length})
            </h2>
            {evaluatedWorks.length === 0 ? (
              <div 
                className="p-8 text-center rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Пока нет оцененных работ</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {evaluatedWorks.map((work) => (
                  <div 
                    key={work.id} 
                    className="p-6 rounded-xl"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderLeft: '4px solid #10B981',
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 
                            className="text-md font-medium"
                            style={{ color: '#FFF' }}
                          >
                            {work.title}
                          </h4>
                          <span 
                            className="px-3 py-1 rounded-full text-sm font-medium"
                            style={{
                              backgroundColor: 'rgba(16, 185, 129, 0.1)',
                              color: '#10B981',
                              border: '1px solid rgba(16, 185, 129, 0.2)',
                            }}
                          >
                            {work.score?.toFixed(1)} / 10
                          </span>
                        </div>
                        {!selectedCompetition && (
                          <p 
                            className="mb-2"
                            style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                          >
                            {work.competitionTitle}
                          </p>
                        )}
                        {work.feedback && (
                          <p 
                            className="text-sm italic"
                            style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                          >
                            &quot;{work.feedback}&quot;
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="secondary" 
                          className="flex items-center gap-2"
                          onClick={() => handleViewWork(work)}
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            color: '#FFF',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          }}
                        >
                          <Eye className="w-4 h-4" />
                          Просмотр
                        </Button>
                        <Button 
                          variant="ghost" 
                          className="flex items-center gap-2"
                          onClick={() => handleEvaluateWork(work)}
                          style={{
                            backgroundColor: 'transparent',
                            color: 'rgba(255, 255, 255, 0.72)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                            e.currentTarget.style.color = '#FFF'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent'
                            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                          }}
                        >
                          Edit
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Модальное окно просмотра работы */}
      {viewingWork && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div 
            className="rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            style={{
              backgroundColor: 'rgba(13, 5, 18, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div 
              className="sticky top-0 px-6 py-4 flex items-center justify-between"
              style={{
                backgroundColor: 'rgba(13, 5, 18, 0.95)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div>
                <h2 
                  className={`${interTight.className} text-xl font-normal`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  Просмотр работы
                </h2>
                <p 
                  className="text-sm"
                  style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                >
                  {viewingWork.competitionTitle}
                </p>
              </div>
              <button
                onClick={() => setViewingWork(null)}
                className="p-2 rounded-full transition-colors"
                style={{
                  color: 'rgba(255, 255, 255, 0.72)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                  e.currentTarget.style.color = '#FFF'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Информация о дате отправки (без данных участника для анонимной оценки) */}
              <div 
                className="flex items-center justify-end p-4 rounded-lg"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="text-right">
                  <p 
                    className="text-sm"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    Отправлено
                  </p>
                  <p 
                    className="text-sm font-medium"
                    style={{ color: '#FFF' }}
                  >
                    {formatDateTime(viewingWork.submittedAt)}
                  </p>
                </div>
              </div>

              {/* Название и описание работы */}
              <div>
                <h3 
                  className={`${interTight.className} text-lg font-normal mb-2`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  {viewingWork.title}
                </h3>
                <p 
                  className="whitespace-pre-wrap"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  {viewingWork.description}
                </p>
              </div>

              {/* Комментарий участника */}
              {viewingWork.comment && (
                <div 
                  className="p-4 rounded-lg"
                  style={{
                    backgroundColor: 'rgba(59, 130, 246, 0.05)',
                    border: '1px solid rgba(59, 130, 246, 0.2)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4" style={{ color: '#3B82F6' }} />
                    <h4 
                      className="font-medium"
                      style={{ color: '#3B82F6' }}
                    >
                      Комментарий участника
                    </h4>
                  </div>
                  <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{viewingWork.comment}</p>
                </div>
              )}

              {/* Ссылки */}
              {(viewingWork.repositoryUrl || viewingWork.demoUrl) && (
                <div className="flex flex-wrap gap-3">
                  {viewingWork.repositoryUrl && (
                    <a
                      href={viewingWork.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        color: '#FFF',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      <ExternalLink className="w-4 h-4" />
                      GitHub репозиторий
                    </a>
                  )}
                  {viewingWork.demoUrl && (
                    <a
                      href={viewingWork.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
                      style={{
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        color: '#3B82F6',
                        border: '1px solid rgba(59, 130, 246, 0.2)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(59, 130, 246, 0.15)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(59, 130, 246, 0.1)'
                      }}
                    >
                      <ExternalLink className="w-4 h-4" />
                      Демо
                    </a>
                  )}
                </div>
              )}

              {/* Прикреплённые файлы */}
              <div>
                <h4 
                  className="font-medium mb-3 flex items-center gap-2"
                  style={{ color: '#FFF' }}
                >
                  <Paperclip className="w-4 h-4" />
                  Прикреплённые файлы ({viewingWork.files.length})
                </h4>
                <div className="space-y-2">
                  {viewingWork.files.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-3 rounded-lg transition-colors"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{getFileIcon(file.type)}</span>
                        <div>
                          <p 
                            className="font-medium"
                            style={{ color: '#FFF' }}
                          >
                            {file.name}
                          </p>
                          <p 
                            className="text-sm"
                            style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                          >
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="flex items-center gap-1"
                        style={{
                          backgroundColor: 'transparent',
                          color: 'rgba(255, 255, 255, 0.72)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                          e.currentTarget.style.color = '#FFF'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent'
                          e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                        }}
                      >
                        <Download className="w-4 h-4" />
                        Скачать
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Текущая оценка (если есть) */}
              {viewingWork.status === 'evaluated' && (
                <div 
                  className="p-4 rounded-lg"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.05)',
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 
                      className="font-medium"
                      style={{ color: '#10B981' }}
                    >
                      Ваша оценка
                    </h4>
                    <span 
                      className="text-2xl font-bold"
                      style={{ color: '#10B981' }}
                    >
                      {viewingWork.score?.toFixed(1)} / 10
                    </span>
                  </div>
                  {viewingWork.feedback && (
                    <p 
                      className="italic"
                      style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                    >
                      &quot;{viewingWork.feedback}&quot;
                    </p>
                  )}
                </div>
              )}
            </div>
            
            <div 
              className="sticky bottom-0 p-4 flex gap-3 justify-end"
              style={{
                backgroundColor: 'rgba(13, 5, 18, 0.95)',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <Button
                variant="secondary"
                onClick={() => setViewingWork(null)}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#FFF',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
              >
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => handleEvaluateWork(viewingWork)}
                style={{
                  background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  color: '#FFF',
                  border: 'none',
                }}
              >
                <Scale className="w-4 h-4 mr-2" />
                {viewingWork.status === 'evaluated' ? 'Изменить оценку' : 'Оценить работу'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно оценки */}
      {selectedWork && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div 
            className="rounded-lg shadow-xl max-w-lg w-full"
            style={{
              backgroundColor: 'rgba(13, 5, 18, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div 
              className="p-6"
              style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}
            >
              <h2 
                className={`${interTight.className} text-xl font-normal`}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                }}
              >
                Оценка работы
              </h2>
              <p 
                className="text-sm mt-1"
                style={{ color: 'rgba(255, 255, 255, 0.6)' }}
              >
                {selectedWork.title}
              </p>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Оценка */}
              <div>
                <label 
                  className="block text-sm font-medium mb-2"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Оценка (0-10)
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={evaluationScore}
                    onChange={(e) => setEvaluationScore(parseFloat(e.target.value))}
                    className="flex-1 h-2 rounded-lg appearance-none cursor-pointer"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    }}
                  />
                  <span 
                    className="text-2xl font-bold w-16 text-center"
                    style={{ color: '#F59E0B' }}
                  >
                    {evaluationScore.toFixed(1)}
                  </span>
                </div>
                <div 
                  className="flex justify-between text-xs mt-1"
                  style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                >
                  <span>Плохо</span>
                  <span>Средне</span>
                  <span>Отлично</span>
                </div>
              </div>

              {/* Комментарий */}
              <div>
                <label 
                  className="block text-sm font-medium mb-2"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Комментарий к оценке
                </label>
                <textarea
                  value={evaluationFeedback}
                  onChange={(e) => setEvaluationFeedback(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 rounded-lg focus:outline-none transition-all resize-none"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                  }}
                  placeholder="Напишите комментарий для участника..."
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }}
                />
              </div>
            </div>
            
            <div 
              className="p-6 flex gap-3 justify-end"
              style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}
            >
              <Button
                variant="secondary"
                onClick={() => setSelectedWork(null)}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#FFF',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleSubmitEvaluation}
                disabled={submittingEvaluation}
                style={{
                  background: submittingEvaluation 
                    ? 'rgba(255, 255, 255, 0.1)' 
                    : 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  color: '#FFF',
                  border: 'none',
                }}
              >
                {submittingEvaluation ? 'Сохранение...' : 'Save оценку'}
              </Button>
            </div>
          </div>
        </div>
      )}
        </div>
      </section>
    </div>
  )
}

export default function JudgeDashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-white">Loading...</div>
        </div>
      </div>
    }>
      <JudgeDashboardPageContent />
    </Suspense>
  )
}
