'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { Button, Badge, Card } from '@/shared/ui'
import { Competition, formatCompetitionScoreValue } from '@/entities/competition'
import { UploadSolutionModal } from '@/entities/competition/ui/upload-solution-modal'
import { CompetitionRatingModal } from '@/entities/competition/ui/competition-rating-modal'
import { CreateDiscussionModal, CompetitionDiscussion } from '@/entities/competition/ui/create-discussion-modal'
import { competitionThemeGradients, competitionThemeIcons, competitionThemeLabels, competitionLevelLabels } from '@/entities/competition/lib/theme'
import { formatDate, getTimeRemaining, getPluralForm } from '@/shared/lib/utils'
import {
  Download,
  Upload,
  MessageSquare,
  Users,
  Calendar,
  Award,
  FileText,
  Database,
  Clock,
  Briefcase,
  ArrowLeft,
  Code,
  Trophy,
  BookOpen,
  Users as UsersIcon,
  Star,
  Check,
  Tag,
  Scale,
  Plus,
  UserPlus,
} from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export default function CompetitionPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const rawId = params?.id
  const competitionId = (Array.isArray(rawId) ? rawId[0] : rawId) ?? ''
  const [competition, setCompetition] = useState<Competition | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const authCheckDone = useRef(false)
  
  // Проверка авторизации при загрузке страницы
  useEffect(() => {
    // Выполняем проверку только один раз
    if (authCheckDone.current) return
    
    if (status === 'loading') return
    
    if (status === 'unauthenticated') {
      authCheckDone.current = true
      router.push(`/auth?callbackUrl=${encodeURIComponent(`/competitions/${competitionId}`)}`)
      return
    }
    
    // Если авторизован, продолжаем загрузку competitions
    if (status === 'authenticated' && session?.user) {
      authCheckDone.current = true
    }
  }, [status, session, router, competitionId])
  
  useEffect(() => {
    // Загружаем competition только если авторизованы
    if (status !== 'authenticated' || !session?.user) return
    
    const loadCompetition = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/competitions')
        if (response.ok) {
          const competitions = await response.json()
          const found = competitions.find((c: Competition) => c.id === competitionId)
          setCompetition(found || null)
        }
      } catch (error) {
        console.error('Error loading competition:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadCompetition()
  }, [competitionId, status, session])

  const [activeTab, setActiveTab] = useState<'description' | 'data' | 'code' | 'discussion' | 'leaderboard' | 'rules' | 'team'>('description')
  const [hasParticipated, setHasParticipated] = useState(false)
  const [hasSolutionSubmitted, setHasSolutionSubmitted] = useState(false)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [leaderboardPeriod, setLeaderboardPeriod] = useState<'month' | 'all'>('all')
  const [leaderboardCategory, setLeaderboardCategory] = useState('Global')
  const [competitionLeaderboard, setCompetitionLeaderboard] = useState<
    Array<{
      position: number
      name: string
      username: string | null
      score: number
      avatar: string | null
    }>
  >([])
  const [leaderboardLoading, setLeaderboardLoading] = useState(false)
  
  // Состояние для participants команды
  interface TeamMember {
    id: string
    name: string
    email: string
    role: 'leader' | 'editor' | 'developer' | 'mentor'
    status: 'online' | 'offline' | 'meeting' | 'away'
    lastActivity: string
    avatarColor: string
  }
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  
  // Состояние для модалки invitations
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'leader' | 'editor' | 'developer' | 'mentor'>('editor')
  const [inviteLink, setInviteLink] = useState('')
  
  // Состояние для вкладок команды и отправленных приглашений
  const [teamSubTab, setTeamSubTab] = useState<'members' | 'invitations'>('members')
  
  // Состояние для модалки настроек команды
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false)
  const [settingsTab, setSettingsTab] = useState<'general' | 'access' | 'notifications'>('general')
  const [teamName, setTeamName] = useState('Acme Corp Engineering')
  const [teamSlug, setTeamSlug] = useState('engineering')
  
  interface PendingInvitation {
    id: string
    email: string
    role: 'leader' | 'editor' | 'developer' | 'mentor'
    sentAt: Date
    status: 'pending' | 'accepted' | 'cancelled'
  }
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([])
  const [showRatingModal, setShowRatingModal] = useState(false)
  const [ratingMode, setRatingMode] = useState<'competition' | 'tool'>('tool')
  const [ratingForm, setRatingForm] = useState<{
    scores: Record<string, number>
    comment: string
  }>({
    scores: {},
    comment: '',
  })
  const [isSubmittingRating, setIsSubmittingRating] = useState(false)
  const [ratingSubmitted, setRatingSubmitted] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  
  // Ref для скролла табов
  const tabsScrollRef = useRef<HTMLDivElement>(null)
  
  // Функция для прокрутки к выбранному табу
  const scrollToTab = (tabId: string) => {
    const container = tabsScrollRef.current
    if (!container) return
    
    const button = container.querySelector(`[data-tab="${tabId}"]`) as HTMLElement
    if (!button) return
    
    const containerRect = container.getBoundingClientRect()
    const buttonRect = button.getBoundingClientRect()
    
    const scrollLeft = button.offsetLeft - (containerRect.width / 2) + (buttonRect.width / 2)
    container.scrollTo({ left: scrollLeft, behavior: 'smooth' })
  }
  
  // Обработчик переключения таба
  const handleTabChange = (tab: 'description' | 'data' | 'code' | 'discussion' | 'leaderboard' | 'rules' | 'team') => {
    setActiveTab(tab)
    scrollToTab(tab)
  }
  
  // Состояние для обсуждений
  const [discussions, setDiscussions] = useState<CompetitionDiscussion[]>([])
  const [isCreateDiscussionModalOpen, setIsCreateDiscussionModalOpen] = useState(false)
  
  // Загрузка обсуждений из localStorage
  useEffect(() => {
    if (!competitionId) return
    const storageKey = `competition_discussions_${competitionId}`
    const stored = localStorage.getItem(storageKey)
    if (stored) {
      try {
        setDiscussions(JSON.parse(stored))
      } catch (e) {
        console.error('Error parsing discussions:', e)
      }
    }
  }, [competitionId])
  
  // Функция форматирования относительного времени
  const formatRelativeTime = (dateString: string): string => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffSeconds = Math.floor(diffMs / 1000)
    const diffMinutes = Math.floor(diffSeconds / 60)
    const diffHours = Math.floor(diffMinutes / 60)
    const diffDays = Math.floor(diffHours / 24)
    
    if (diffSeconds < 60) return 'just now'
    if (diffMinutes < 60) return `${diffMinutes} min. ago`
    if (diffHours < 24) return `${diffHours} hr. ago`
    if (diffDays < 7) return `${diffDays} days ago`
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
  }
  
  const handleDiscussionCreated = (newDiscussion: CompetitionDiscussion) => {
    setDiscussions(prev => [newDiscussion, ...prev])
  }
  
  // Проверка, является ли пользователь партнером, администратором or судьей
  const userRole = (session?.user as any)?.role
  const userId = (session?.user as any)?.id || session?.user?.email
  const userEmail = session?.user?.email
  const isPartner = userRole === 'partner' || userId === 'partner-1' || session?.user?.email === 'partner@example.com'
  const isAdmin = userRole === 'admin' || userId === 'admin-1'
  const isJudge = userRole === 'judge' || userId === 'judge-1' || userEmail === 'judge@hackplatform.com'

  // Проверяем, оценивал ли пользователь уже этот конcourse
  useEffect(() => {
    if (!session?.user || isPartner || !competition) return

    const checkExistingRating = async () => {
      try {
        const response = await fetch(`/api/competitions/${competition.id}/ratings`)
        if (response.ok) {
          const data = await response.json()
          const userRating = data.ratings?.find((r: any) => r.userId === userId)
          if (userRating) {
            setRatingForm({
              scores: userRating.scores ?? {},
              comment: userRating.comment ?? '',
            })
            setRatingSubmitted(true)
          }
        }
      } catch (error) {
        console.error('Error checking existing rating:', error)
      }
    }

    checkExistingRating()
  }, [session, competition, userId, isPartner])

  // Проверка статуса participation и наличия загруженных решений
  useEffect(() => {
    if (!session?.user || !competition) return

    const checkParticipationStatus = async () => {
      try {
        const response = await fetch(`/api/competitions/${competition.id}/participate`)
        if (response.ok) {
          const data = await response.json()
          setHasParticipated(data.isParticipating)
        }
      } catch (error) {
        console.error('Error checking participation status:', error)
      }
    }

    const checkSubmissionStatus = async () => {
      try {
        const response = await fetch(`/api/submissions?competition_id=${competition.id}`)
        if (response.ok) {
          const data = await response.json()
          // Если есть хотя бы одно решение от текущего пользователя
          const userSubmissions = data.submissions?.filter(
            (s: any) => s.userEmail === session.user?.email
          ) || []
          if (userSubmissions.length > 0) {
            setHasSolutionSubmitted(true)
            // Если пользователь загружал решение, значит он точно participated
            setHasParticipated(true)
          }
        }
      } catch (error) {
        console.error('Error checking submission status:', error)
      }
    }

    checkParticipationStatus()
    checkSubmissionStatus()
  }, [session, competition])

  useEffect(() => {
    if (!competition || activeTab !== 'leaderboard') return
    let cancelled = false
    const loadLeaderboard = async () => {
      setLeaderboardLoading(true)
      try {
        const res = await fetch(`/api/competitions/${competition.id}/leaderboard`)
        const data = await res.json()
        if (!cancelled && res.ok && Array.isArray(data.entries)) {
          setCompetitionLeaderboard(
            data.entries.map((e: { position: number; name: string; username?: string | null; score: number; avatar?: string | null }) => ({
              position: e.position,
              name: e.name,
              username: e.username ?? null,
              score: e.score,
              avatar: e.avatar ?? null,
            })),
          )
        }
      } catch (err) {
        console.error('Error loading competition leaderboard:', err)
      } finally {
        if (!cancelled) setLeaderboardLoading(false)
      }
    }
    void loadLeaderboard()
    return () => {
      cancelled = true
    }
  }, [competition, activeTab])

  const handleRatingSubmit = async (formData: {
    scores: Record<string, number>
    comment: string
  }) => {
    if (!competition) return

    setIsSubmittingRating(true)
    try {
      const response = await fetch(`/api/competitions/${competition.id}/ratings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error('Rating save error')
      }

      setRatingForm(formData)
      setRatingSubmitted(true)
      setShowRatingModal(false)
    } catch (error) {
      console.error('Error submitting rating:', error)
      alert('Could not save rating. Please try again later.')
    } finally {
      setIsSubmittingRating(false)
    }
  }

  
  // Определяем, нужно ли показывать вкладку "Код" (для задач по разработке)
  const showCodeTab = competition ? (competition.theme === 'Python') : false
  
  const [isParticipating, setIsParticipating] = useState(false)
  
  const handleParticipate = async () => {
    if (!competition || isParticipating) return
    
    setIsParticipating(true)
    try {
      const response = await fetch(`/api/competitions/${competition.id}/participate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        setHasParticipated(true)
        
        // Добавляем текущего пользователя в команду
        if (session?.user) {
          const userName = session.user.name || session.user.email?.split('@')[0] || 'Participant'
          const userEmail = session.user.email || 'user@example.com'
          
          // Проверяем, не добавлен ли уже пользователь
          const alreadyInTeam = teamMembers.some(m => m.email === userEmail)
          if (!alreadyInTeam) {
            const newMember: TeamMember = {
              id: userId || 'user-' + Date.now(),
              name: userName,
              email: userEmail,
              role: 'developer',
              status: 'online',
              lastActivity: 'Now',
              avatarColor: '#10b981',
            }
            setTeamMembers(prev => [...prev, newMember])
          }
        }
      } else {
        const errorData = await response.json()
        if (errorData.error === 'You are already participating in this competition') {
          setHasParticipated(true)
        } else {
          alert(errorData.error || 'Competition registration error')
        }
      }
    } catch (error) {
      console.error('Error participating in competition:', error)
      alert('Competition registration error')
    } finally {
      setIsParticipating(false)
    }
  }

  const handleApplyForJudging = () => {
    // Обработчик подачи заявки на судейство
    // TODO: Add логику отправки заявки на сервер
    alert('Judging application submitted! We will contact you shortly.')
  }

  const handleGenerateInviteLink = () => {
    const randomId = Math.random().toString(36).substring(2, 10)
    setInviteLink(`https://hackplatform.com/invite/${randomId}`)
  }

  const handleCopyInviteLink = () => {
    if (inviteLink) {
      navigator.clipboard.writeText(inviteLink)
    }
  }

  const handleSendInvite = () => {
    if (inviteEmail) {
      // Добавляем приглашение в список ожидающих
      const newInvitation: PendingInvitation = {
        id: 'invite-' + Date.now(),
        email: inviteEmail,
        role: inviteRole,
        sentAt: new Date(),
        status: 'pending',
      }
      setPendingInvitations(prev => [...prev, newInvitation])
      setInviteEmail('')
      setInviteRole('editor')
      setInviteLink('')
      setIsInviteModalOpen(false)
    }
  }

  const handleCancelInvitation = (inviteId: string) => {
    setPendingInvitations(prev => prev.filter(inv => inv.id !== inviteId))
  }

  const handleResendInvitation = (inviteId: string) => {
    setPendingInvitations(prev => prev.map(inv => 
      inv.id === inviteId ? { ...inv, sentAt: new Date() } : inv
    ))
  }

  const getTimeSinceInvite = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)
    
    if (diffDays > 0) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`
    if (diffHours > 0) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`
    if (diffMins > 0) return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`
    return 'Just now'
  }

  useEffect(() => {
    if (!competition) {
      setTimeRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 })
      return
    }
    
    setTimeRemaining(getTimeRemaining(competition.endDate))
    const interval = setInterval(() => {
      setTimeRemaining(getTimeRemaining(competition.endDate))
    }, 1000)
    return () => clearInterval(interval)
  }, [competition])

  // Проверяем, истекло ли время competitions (независимо от статуса в БД)
  // Считаем время истёкшим только если competition загружено и все значения равны 0
  const isTimeExpired = competition && timeRemaining.days === 0 && timeRemaining.hours === 0 && timeRemaining.minutes === 0 && timeRemaining.seconds === 0
  
  // Соревнование считается активным только если статус 'open' И время не истекло
  const isCompetitionActive = competition?.status === 'open' && !isTimeExpired

  // Показываем загрузку пока проверяем авторизацию or загружаем данные
  if (status === 'loading' || (status === 'authenticated' && isLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0D0512' }}>
        <div className="text-white">Loading...</div>
      </div>
    )
  }
  
  // Если не авторизован, показываем загрузку (должен произойти редирект)
  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0D0512' }}>
        <div className="text-white">Redirecting...</div>
      </div>
    )
  }
  
  if (!competition) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 
              className={`${interTight.className} text-2xl font-bold mb-4`}
              style={{ color: '#FFF' }}
            >
              Competition not found
            </h1>
            <Link href="/competitions">
              <button
                className="px-6 py-3 rounded-lg font-medium transition-all"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  color: '#FFF',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                Back to competitions
              </button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const CoverIcon = competitionThemeIcons[competition.theme]
  const coverGradient = competitionThemeGradients[competition.theme]

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      {/* Hero Block - Figma Design */}
      <section className="competition-hero">
        {/* Background */}
        <div 
          className={`hero-bg ${!competition.imageUrl ? 'no-image' : ''}`}
          style={{
            backgroundImage: competition.imageUrl 
              ? `url(${competition.imageUrl})`
              : undefined,
          }}
        />

        {/* Text Content */}
        <div className="text-content">
          {/* Кнопка назад */}
          <Link href="/competitions" className="back-button">
            <ArrowLeft className="w-4 h-4" />
            Back to competitions
          </Link>

          {/* Title */}
          <h1 className={`hero-title ${interTight.className}`}>
            {competition.title}
          </h1>

          {/* Meta Info - Vertical Stack */}
          <div className="meta-info">
            {/* Time Remaining */}
            <div className="meta-item">
              <Image 
                src="/icons/clock-filled.svg" 
                alt="" 
                width={26} 
                height={26}
                className="meta-icon"
              />
              <span>
                {isCompetitionActive && timeRemaining.days > 0 
                  ? `Remaining ${timeRemaining.days} ${timeRemaining.days === 1 ? 'day' : timeRemaining.days < 5 ? 'days' : 'days'}.`
                  : isTimeExpired || competition.status === 'closed'
                  ? 'Completed'
                  : competition.status === 'reviewing'
                  ? 'Reviewing results'
                  : isCompetitionActive
                  ? `Until ${formatDate(competition.endDate)}`
                  : 'Completed'
                }
              </span>
            </div>

            {/* Participants */}
            <div className="meta-item">
              <Image 
                src="/icons/person-filled.svg" 
                alt="" 
                width={26} 
                height={26}
                className="meta-icon"
              />
              <span>{competition.participantsCount} participants</span>
            </div>

            {/* Prize */}
            {competition.prize && (
              <div className="meta-item">
                <Image 
                  src="/icons/ruble-circle.svg" 
                  alt="" 
                  width={26} 
                  height={26}
                  className="meta-icon"
                />
                <span>Prize: {competition.prize}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            {/* Кнопка "Принять participation" or "Upload solution" — только когда competition активно (открыто И время не истекло) */}
            {isCompetitionActive && !isPartner && !isAdmin && (
              <button
                onClick={hasParticipated ? () => setIsUploadModalOpen(true) : handleParticipate}
                disabled={isParticipating}
                className="primary-button"
              >
                {isParticipating ? 'Loading...' : hasParticipated ? 'Upload solution' : 'Join competition'}
              </button>
            )}

            {/* Кнопка "Rate" — когда competition завершено (закрыто ИЛИ время истекло) и пользователь participated */}
            {(competition.status === 'closed' || competition.status === 'reviewing' || isTimeExpired) && hasParticipated && !isPartner && !isAdmin && !ratingSubmitted && (
              <button
                onClick={() => {
                  setRatingMode('competition')
                  setShowRatingModal(true)
                }}
                className="primary-button"
              >
                Rate
              </button>
            )}
          </div>
        </div>

        <style jsx>{`
          .competition-hero {
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: flex-start;
            align-self: stretch;
            width: 100%;
            height: auto;
            min-height: 600px;
            padding: 140px 16px 48px 16px;
            gap: 32px;
            background-color: #0D0512;
            overflow: visible;
          }

          .hero-bg {
            position: absolute;
            inset: 0;
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            pointer-events: none;
          }

          .hero-bg.no-image {
            background: linear-gradient(135deg, #0D0512 0%, #1a0a2e 40%, #2d1b4e 100%);
          }

          :global(.back-button) {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 8px 16px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 8px;
            color: #FFF;
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            font-weight: 400;
            text-decoration: none;
            transition: background-color 0.2s ease;
            width: fit-content;
          }

          :global(.back-button:hover) {
            background: rgba(255, 255, 255, 0.1);
          }

          .text-content {
            position: relative;
            z-index: 2;
            display: flex;
            flex-direction: column;
            gap: 24px;
            width: 100%;
            max-width: 697px;
          }

          .hero-title {
            color: #FFF;
            font-family: 'Inter Tight', sans-serif;
            font-size: 28px;
            font-style: normal;
            font-weight: 400;
            line-height: 32px;
            letter-spacing: -0.56px;
            margin: 0;
            word-break: break-word;
            overflow-wrap: break-word;
            hyphens: auto;
          }

          .meta-info {
            display: flex;
            flex-direction: column;
            gap: 6px;
          }

          .meta-item {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #FFF;
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            font-weight: 400;
            letter-spacing: -0.28px;
          }

          :global(.meta-icon) {
            width: 18px;
            height: 18px;
            flex-shrink: 0;
            filter: brightness(0) invert(1);
          }

          .action-buttons {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .primary-button {
            display: flex;
            padding: 12px 20px;
            justify-content: center;
            align-items: center;
            background: linear-gradient(339deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%);
            border: none;
            border-radius: 8px;
            color: #FFF;
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            font-weight: 600;
            line-height: 20px;
            letter-spacing: -0.168px;
            cursor: pointer;
            transition: opacity 0.2s ease, transform 0.1s ease;
            width: fit-content;
          }

          @media (min-width: 640px) {
            .primary-button {
              padding: 16px 24px;
              font-size: 17px;
              line-height: 24px;
              letter-spacing: -0.204px;
            }
          }

          .primary-button:hover {
            opacity: 0.9;
            transform: translateY(-2px);
          }

          .primary-button:disabled {
            opacity: 0.7;
            cursor: not-allowed;
            transform: none;
          }


          /* Tablet styles */
          @media (min-width: 640px) {
            .competition-hero {
              padding: 190px 24px 64px 24px;
              min-height: 650px;
              gap: 40px;
            }

            .hero-title {
              font-size: 48px;
              line-height: 52px;
              letter-spacing: -0.96px;
            }

            .meta-item {
              font-size: 20px;
            }

            :global(.meta-icon) {
              width: 24px;
              height: 24px;
            }

            .action-buttons {
              flex-direction: row;
              gap: 16px;
            }
          }

          /* Desktop styles */
          @media (min-width: 768px) {
            .competition-hero {
              padding: 40px 40px 40px max(40px, (100% - 1130px) / 2);
              min-height: 750px;
              gap: 50px;
            }

            .text-content {
              margin-top: 180px;
            }

            .hero-title {
              font-size: 52px;
              line-height: 56px;
              letter-spacing: -1.04px;
            }

            .meta-item {
              font-size: 22px;
              letter-spacing: -0.44px;
            }

            :global(.meta-icon) {
              width: 26px;
              height: 26px;
            }
          }

          /* Large desktop styles */
          @media (min-width: 1024px) {
            .competition-hero {
              height: 852px;
              min-height: 852px;
              padding: 246px 40px 422px max(40px, (100% - 1130px) / 2);
              gap: 50px;
            }

            .text-content {
              margin-top: 0;
            }

            .hero-title {
              font-size: 62px;
              line-height: 64px;
              letter-spacing: -1.24px;
            }
          }
        `}</style>
      </section>

      {/* Детальная информация */}
      <section 
        className="py-12"
        style={{
          backgroundColor: '#0D0512',
        }}
      >
        <div className="page-container">
          {/* Flip-clock Timer Section — показываем только если competition активно */}
          {isCompetitionActive && (
            <div className="flex flex-col items-center gap-6 sm:gap-11 py-8 sm:py-12 px-4 w-full">
              <h2 
                className={`${interTight.className} text-center w-full text-[28px] sm:text-[42px] md:text-[62px] leading-[32px] sm:leading-[46px] md:leading-[60px]`}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                  fontWeight: 400,
                  letterSpacing: '-1.24px',
                }}
              >
                Until the competition ends
              </h2>
              
              {/* Flip Clock */}
              <div className="flex items-start justify-center gap-3 sm:gap-5 flex-wrap">
                {/* Days */}
                <div className="flex flex-col items-center gap-1.5 sm:gap-2.5 w-[70px] sm:w-[100px] md:w-[145px]">
                  <div className="flex gap-1 sm:gap-1.5 w-full h-[50px] sm:h-[70px] md:h-[100px]">
                    <div className="flex-1 flex flex-col gap-0.5">
                      <div 
                        className="flex-1 overflow-hidden rounded-md sm:rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', border: '0.5px solid rgba(255, 255, 255, 0.2)' }}
                      >
                        <span className="text-[32px] sm:text-[48px] md:text-[72px] font-medium text-white/80" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {Math.floor(timeRemaining.days / 10)}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col gap-0.5">
                      <div 
                        className="flex-1 overflow-hidden rounded-md sm:rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', border: '0.5px solid rgba(255, 255, 255, 0.2)' }}
                      >
                        <span className="text-[32px] sm:text-[48px] md:text-[72px] font-medium text-white/80" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {timeRemaining.days % 10}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[12px] sm:text-[14px] md:text-[16px] text-white">Days</span>
                </div>

                {/* Hours */}
                <div className="flex flex-col items-center gap-1.5 sm:gap-2.5 w-[70px] sm:w-[100px] md:w-[145px]">
                  <div className="flex gap-1 sm:gap-1.5 w-full h-[50px] sm:h-[70px] md:h-[100px]">
                    <div className="flex-1 flex flex-col gap-0.5">
                      <div 
                        className="flex-1 overflow-hidden rounded-md sm:rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', border: '0.5px solid rgba(255, 255, 255, 0.2)' }}
                      >
                        <span className="text-[32px] sm:text-[48px] md:text-[72px] font-medium text-white/80" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {Math.floor(timeRemaining.hours / 10)}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col gap-0.5">
                      <div 
                        className="flex-1 overflow-hidden rounded-md sm:rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', border: '0.5px solid rgba(255, 255, 255, 0.2)' }}
                      >
                        <span className="text-[32px] sm:text-[48px] md:text-[72px] font-medium text-white/80" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {timeRemaining.hours % 10}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[12px] sm:text-[14px] md:text-[16px] text-white">Hours</span>
                </div>

                {/* Minutes */}
                <div className="flex flex-col items-center gap-1.5 sm:gap-2.5 w-[70px] sm:w-[100px] md:w-[145px]">
                  <div className="flex gap-1 sm:gap-1.5 w-full h-[50px] sm:h-[70px] md:h-[100px]">
                    <div className="flex-1 flex flex-col gap-0.5">
                      <div 
                        className="flex-1 overflow-hidden rounded-md sm:rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', border: '0.5px solid rgba(255, 255, 255, 0.2)' }}
                      >
                        <span className="text-[32px] sm:text-[48px] md:text-[72px] font-medium text-white/80" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {Math.floor(timeRemaining.minutes / 10)}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col gap-0.5">
                      <div 
                        className="flex-1 overflow-hidden rounded-md sm:rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', border: '0.5px solid rgba(255, 255, 255, 0.2)' }}
                      >
                        <span className="text-[32px] sm:text-[48px] md:text-[72px] font-medium text-white/80" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {timeRemaining.minutes % 10}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[12px] sm:text-[14px] md:text-[16px] text-white">Minutes</span>
                </div>
              </div>
            </div>
          )}

          {/* Segmented Control (Tabs) */}
          <div className="tabs-container mb-8 sm:mb-12 px-4 sm:px-0">
            <div className="tabs-scroll-wrapper" ref={tabsScrollRef}>
              <div className="tabs-inner">
                <button
                  data-tab="description"
                  onClick={() => handleTabChange('description')}
                  className={`tab-button ${activeTab === 'description' ? 'active' : ''}`}
                >
                  Description
                </button>
                <button
                  data-tab="data"
                  onClick={() => handleTabChange('data')}
                  className={`tab-button ${activeTab === 'data' ? 'active' : ''}`}
                >
                  Data
                </button>
                <button
                  data-tab="discussion"
                  onClick={() => handleTabChange('discussion')}
                  className={`tab-button ${activeTab === 'discussion' ? 'active' : ''}`}
                >
                  Discussion
                </button>
                <button
                  data-tab="leaderboard"
                  onClick={() => handleTabChange('leaderboard')}
                  className={`tab-button ${activeTab === 'leaderboard' ? 'active' : ''}`}
                >
                  Top participants
                </button>
                <button
                  data-tab="team"
                  onClick={() => handleTabChange('team')}
                  className={`tab-button ${activeTab === 'team' ? 'active' : ''}`}
                >
                  Team
                </button>
              </div>
            </div>
            <style jsx>{`
              .tabs-container {
                display: flex;
                justify-content: center;
                width: 100%;
              }
              .tabs-scroll-wrapper {
                width: 100%;
                max-width: 1130px;
                overflow-x: auto;
                -webkit-overflow-scrolling: touch;
                scrollbar-width: none;
                -ms-overflow-style: none;
              }
              .tabs-scroll-wrapper::-webkit-scrollbar {
                display: none;
              }
              .tabs-inner {
                display: flex;
                align-items: center;
                background-color: #151519;
                border-radius: 8px;
                padding: 4px;
                min-width: fit-content;
                gap: 2px;
              }
              .tab-button {
                flex: 1 0 auto;
                display: flex;
                align-items: center;
                justify-content: center;
                white-space: nowrap;
                background-color: transparent;
                border-radius: 6px;
                color: #FFF;
                font-family: Inter, sans-serif;
                font-size: 13px;
                font-weight: 500;
                letter-spacing: -0.08px;
                padding: 10px 12px;
                line-height: 1.4;
                transition: all 0.2s;
              }
              .tab-button.active {
                background-color: #FFF;
                color: #1a1a1f;
              }
              @media (min-width: 640px) {
                .tab-button {
                  font-size: 14px;
                  padding: 10px 16px;
                }
              }
              @media (min-width: 768px) {
                .tab-button {
                  font-size: 16px;
                  padding: 12px 20px;
                  line-height: 24px;
                }
              }
            `}</style>
          </div>

          {/* Tab Content */}
          <div className="w-full max-w-[1130px] mx-auto px-4 sm:px-6 md:px-0">
            {activeTab === 'description' && (
              <div className="description-content">
                {/* Left Column: Challenge, Goal, Evaluation criteria */}
                <div className="description-column description-column-left">
                  <div className="flex flex-col gap-3 sm:gap-4">
                    <h3 className="description-heading">Challenge</h3>
                    <p className="description-text">
                      {competition.description || 'Develop algorithms and systems for financial market analysis and trading decisions.'}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 sm:gap-4">
                    <h3 className="description-heading">Goal</h3>
                    <p className="description-text">
                      Build a market data analysis system that can predict price movements.
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 sm:gap-4">
                    <h3 className="description-heading">Evaluation criteria</h3>
                    <p className="description-text">
                      Scored on strategy returns and risk management
                    </p>
                  </div>
                </div>

                {/* Middle Column: General rules */}
                <div className="description-column description-column-middle">
                  <h3 className="description-heading">General rules</h3>
                  <div className="description-text">
                    <p className="mb-4 sm:mb-6">Participants may use any methods and tools allowed by the rules</p>
                    <p className="mb-4 sm:mb-6">External data not provided by organizers is not allowed</p>
                    <p className="mb-4 sm:mb-6">Solutions must be reproducible and include a description of the approach</p>
                    <p className="mb-4 sm:mb-6">Maximum attempts: 10 per day</p>
                    <p>Creating multiple accounts to participate is not allowed</p>
                  </div>
                </div>

                {/* Right Column: Правила этого competitions */}
                <div className="description-column description-column-right">
                  <h3 className="description-heading">Competition rules</h3>
                  <div className="description-text">
                    {competition.rules ? (
                      <p className="whitespace-pre-line">{competition.rules}</p>
                    ) : (
                      <>
                        <p className="mb-4 sm:mb-6">Work with real historical data</p>
                        <p className="mb-4 sm:mb-6">Using insider information is not allowed</p>
                        <p>The algorithm must be transparent and explainable</p>
                      </>
                    )}
                  </div>
                </div>
                
                <style jsx>{`
                  .description-content {
                    display: flex;
                    flex-direction: column;
                    gap: 32px;
                  }
                  .description-column {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    width: 100%;
                  }
                  .description-column-left {
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                  }
                  .description-heading {
                    font-family: Inter, sans-serif;
                    font-size: 22px;
                    font-weight: 500;
                    color: #FFF;
                    letter-spacing: -0.504px;
                    line-height: 28px;
                    margin: 0;
                  }
                  .description-text {
                    font-family: Inter, sans-serif;
                    font-size: 15px;
                    font-weight: 400;
                    color: rgba(255, 255, 255, 0.56);
                    letter-spacing: -0.17px;
                    line-height: 22px;
                  }
                  @media (min-width: 640px) {
                    .description-heading {
                      font-size: 24px;
                      line-height: 30px;
                    }
                    .description-text {
                      font-size: 16px;
                      line-height: 23px;
                    }
                  }
                  @media (min-width: 768px) {
                    .description-content {
                      flex-direction: row;
                      gap: 40px;
                      align-items: flex-start;
                    }
                    .description-column-left {
                      width: 280px;
                      flex-shrink: 0;
                    }
                    .description-column-middle {
                      width: 320px;
                      flex-shrink: 0;
                    }
                    .description-column-right {
                      flex: 1;
                    }
                    .description-heading {
                      font-size: 28px;
                      line-height: 32px;
                    }
                    .description-text {
                      font-size: 17px;
                      line-height: 24px;
                    }
                  }
                  @media (min-width: 1024px) {
                    .description-content {
                      gap: 64px;
                    }
                    .description-column-left {
                      width: 300px;
                    }
                    .description-column-middle {
                      width: 357px;
                    }
                  }
                `}</style>
              </div>
            )}

            {activeTab === 'data' && (
              <div className="flex justify-center w-full">
                <div className="datasets-container">
                  {/* Заголовок и описание */}
                  <div className="datasets-header">
                    <h3 className="datasets-title">Available datasets</h3>
                    <p className="datasets-description">
                      Download datasets to work on the competition. Datasets include training and test data.
                    </p>
                  </div>

                  {/* Кнопки */}
                  <div className="datasets-buttons">
                    <button
                      className="dataset-button"
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(79, 79, 89, 0.4)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(79, 79, 89, 0.24)'
                      }}
                    >
                      <Database className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: '#ebebf2', flexShrink: 0 }} />
                      <span className="dataset-button-text">
                        {competition.datasetUrl ? competition.datasetUrl.split('/').pop() : 'Market-data.csv'}
                      </span>
                    </button>

                    <button
                      className="dataset-button"
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(79, 79, 89, 0.4)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(79, 79, 89, 0.24)'
                      }}
                    >
                      <Download className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: '#ebebf2', flexShrink: 0 }} />
                      <span className="dataset-button-text">Download</span>
                    </button>
                  </div>
                  
                  <style jsx>{`
                    .datasets-container {
                      display: flex;
                      flex-direction: column;
                      gap: 12px;
                      align-items: flex-start;
                      width: 100%;
                      max-width: 1130px;
                      background-color: #161218;
                      border: 1px dashed rgba(255, 255, 255, 0.16);
                      border-radius: 8px;
                      padding: 16px;
                    }
                    .datasets-header {
                      display: flex;
                      flex-direction: column;
                      gap: 8px;
                      width: 100%;
                    }
                    .datasets-title {
                      font-family: Inter, sans-serif;
                      font-size: 20px;
                      font-weight: 500;
                      color: #FFF;
                      letter-spacing: -0.384px;
                      line-height: 26px;
                      margin: 0;
                    }
                    .datasets-description {
                      font-family: Inter, sans-serif;
                      font-size: 14px;
                      font-weight: 400;
                      color: #a4a4b2;
                      letter-spacing: -0.17px;
                      line-height: 20px;
                      margin: 0;
                    }
                    .datasets-buttons {
                      display: flex;
                      flex-direction: column;
                      gap: 12px;
                      width: 100%;
                    }
                    .dataset-button {
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      gap: 8px;
                      background-color: rgba(79, 79, 89, 0.24);
                      border-radius: 8px;
                      padding: 12px 16px;
                      border: none;
                      cursor: pointer;
                      transition: background-color 0.2s;
                      width: 100%;
                    }
                    .dataset-button-text {
                      font-family: Inter, sans-serif;
                      font-size: 14px;
                      font-weight: 600;
                      color: #ebebf2;
                      letter-spacing: -0.204px;
                      line-height: 20px;
                      overflow: hidden;
                      text-overflow: ellipsis;
                      white-space: nowrap;
                    }
                    @media (min-width: 640px) {
                      .datasets-container {
                        padding: 16px 20px;
                        gap: 16px;
                      }
                      .datasets-title {
                        font-size: 22px;
                        line-height: 28px;
                      }
                      .datasets-description {
                        font-size: 16px;
                        line-height: 22px;
                      }
                      .datasets-buttons {
                        flex-direction: row;
                        width: auto;
                      }
                      .dataset-button {
                        width: auto;
                        padding: 14px 20px;
                      }
                      .dataset-button-text {
                        font-size: 16px;
                        line-height: 22px;
                      }
                    }
                    @media (min-width: 768px) {
                      .datasets-container {
                        padding: 16px 24px 24px;
                      }
                      .datasets-title {
                        font-size: 24px;
                        line-height: 28px;
                      }
                      .datasets-description {
                        font-size: 17px;
                        line-height: 24px;
                        max-width: 708px;
                      }
                      .dataset-button {
                        padding: 16px 24px;
                      }
                      .dataset-button-text {
                        font-size: 17px;
                        line-height: 24px;
                      }
                    }
                  `}</style>
                </div>
              </div>
            )}

            {activeTab === 'discussion' && (
              <div className="discussion-section">
                {discussions.length === 0 ? (
                  /* Пустое состояние */
                  <div className="discussion-empty">
                    <div 
                      className="absolute pointer-events-none mix-blend-screen"
                      style={{
                        width: '700px',
                        height: '600px',
                        left: '50%',
                        top: '-200px',
                        transform: 'translateX(-50%) rotate(50deg)',
                        filter: 'blur(100px)',
                        background: 'linear-gradient(135deg, rgba(254, 218, 59, 0.5) 0%, rgba(239, 85, 65, 0.5) 40%, rgba(128, 31, 219, 0.5) 80%)',
                        opacity: 0.3,
                      }}
                    />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <Image 
                        src="/new-icons/discussion.png" 
                        alt="" 
                        width={232} 
                        height={81}
                        className="discussion-empty-image"
                      />
                    </div>
                    <h3 className="discussion-empty-title">No discussions yet</h3>
                    <button
                      onClick={() => setIsCreateDiscussionModalOpen(true)}
                      className="discussion-create-btn"
                    >
                      Create topic
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 sm:gap-6 w-full">
                    <div className="discussion-cards-grid">
                      {discussions.map((discussion) => (
                        <Link
                          key={discussion.id}
                          href={`/competitions/${competitionId}/discussion/${discussion.id}`}
                          className="discussion-card"
                        >
                          <div className="flex items-start justify-between w-full gap-3 sm:gap-5">
                            <div className="flex flex-col gap-1.5 sm:gap-2.5 flex-1 min-w-0">
                              <h3 className="discussion-card-title">{discussion.title}</h3>
                              <p className="discussion-card-content">{discussion.content}</p>
                            </div>
                            <span className="discussion-card-tag" data-type={discussion.tag}>
                              {discussion.tag === 'announcement' ? 'Announcement' : 'New'}
                            </span>
                          </div>
                          <p className="discussion-card-author">{discussion.author}</p>
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <div className="flex items-center gap-3 sm:gap-5">
                              <div className="flex items-center gap-1.5 sm:gap-2.5">
                                <img src="/new-icons/person-filled.svg" alt="" className="w-5 h-5 sm:w-6 sm:h-6 opacity-50" />
                                <span className="discussion-card-meta">
                                  {discussion.replies} {discussion.replies === 1 ? 'reply' : 'replies'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 sm:gap-2.5">
                                <img src="/new-icons/clock-filled.svg" alt="" className="w-5 h-5 sm:w-6 sm:h-6 opacity-50" />
                                <span className="discussion-card-meta">{formatRelativeTime(discussion.createdAt)}</span>
                              </div>
                            </div>
                            {discussion.authorAvatar ? (
                              <img src={discussion.authorAvatar} alt={discussion.author} className="w-5 h-5 sm:w-6 sm:h-6 rounded" style={{ objectFit: 'cover' }} />
                            ) : (
                              <div className="discussion-card-avatar">{discussion.author.charAt(0).toUpperCase()}</div>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                    <div className="discussion-buttons">
                      <Link href={`/competitions/${competitionId}/discussions`} className="discussion-view-all-btn">
                        View all
                      </Link>
                      <button onClick={() => setIsCreateDiscussionModalOpen(true)} className="discussion-create-btn">
                        Create topic
                      </button>
                    </div>
                  </div>
                )}
                <style jsx>{`
                  .discussion-section {
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                    align-items: center;
                    width: 100%;
                    max-width: 1130px;
                    margin: 0 auto;
                  }
                  .discussion-empty {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 20px;
                    width: 100%;
                    overflow: hidden;
                    background-color: #151519;
                    border-radius: 8px;
                    padding: 24px 16px;
                    min-height: 220px;
                  }
                  .discussion-empty :global(.discussion-empty-image) {
                    width: 160px;
                    height: auto;
                  }
                  .discussion-empty-title {
                    font-family: Inter, sans-serif;
                    font-size: 20px;
                    font-weight: 500;
                    color: #FFF;
                    letter-spacing: -0.504px;
                    line-height: 26px;
                    margin: 0;
                    text-align: center;
                    position: relative;
                    z-index: 1;
                  }
                  .discussion-create-btn {
                    display: flex;
                    padding: 12px 20px;
                    justify-content: center;
                    align-items: center;
                    background: linear-gradient(336deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%);
                    border-radius: 8px;
                    color: #FFF;
                    font-family: Inter, sans-serif;
                    font-size: 14px;
                    font-weight: 600;
                    line-height: 20px;
                    letter-spacing: -0.204px;
                    border: none;
                    cursor: pointer;
                    position: relative;
                    z-index: 1;
                    transition: all 0.2s;
                  }
                  .discussion-create-btn:hover {
                    opacity: 0.9;
                    transform: translateY(-2px);
                  }
                  .discussion-cards-grid {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    width: 100%;
                  }
                  .discussion-card {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    background-color: #151519;
                    border-radius: 8px;
                    padding: 16px;
                    text-decoration: none;
                    transition: background-color 0.2s;
                    width: 100%;
                  }
                  .discussion-card:hover {
                    background-color: #1a1a1f;
                  }
                  .discussion-card-title {
                    font-family: Inter, sans-serif;
                    font-size: 18px;
                    font-weight: 500;
                    color: #FFF;
                    letter-spacing: -0.504px;
                    line-height: 24px;
                    margin: 0;
                  }
                  .discussion-card-content {
                    font-family: Inter, sans-serif;
                    font-size: 14px;
                    font-weight: 500;
                    color: rgba(255, 255, 255, 0.56);
                    letter-spacing: -0.28px;
                    line-height: 20px;
                    margin: 0;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                  }
                  .discussion-card-tag {
                    font-family: Inter, sans-serif;
                    font-size: 12px;
                    font-weight: 400;
                    letter-spacing: -0.09px;
                    line-height: 18px;
                    padding: 3px 6px;
                    border-radius: 6px;
                    flex-shrink: 0;
                  }
                  .discussion-card-tag[data-type="announcement"] {
                    background-color: rgba(216, 180, 254, 0.1);
                    color: #d8b4fe;
                  }
                  .discussion-card-tag[data-type="new"] {
                    background-color: rgba(147, 196, 252, 0.1);
                    color: #93c4fc;
                  }
                  .discussion-card-author {
                    font-family: Inter, sans-serif;
                    font-size: 14px;
                    font-weight: 500;
                    color: rgba(255, 255, 255, 0.72);
                    letter-spacing: -0.216px;
                    line-height: 20px;
                    margin: 0;
                  }
                  .discussion-card-meta {
                    font-family: Inter, sans-serif;
                    font-size: 13px;
                    font-weight: 400;
                    color: #6f6f7c;
                    letter-spacing: -0.17px;
                    line-height: 20px;
                  }
                  .discussion-card-avatar {
                    width: 20px;
                    height: 20px;
                    border-radius: 4px;
                    background: linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-family: Inter, sans-serif;
                    font-size: 10px;
                    font-weight: 500;
                    color: #FFF;
                  }
                  .discussion-buttons {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    width: 100%;
                  }
                  .discussion-view-all-btn {
                    display: flex;
                    padding: 12px 20px;
                    justify-content: center;
                    align-items: center;
                    background-color: #151519;
                    border-radius: 8px;
                    color: #FFF;
                    font-family: Inter, sans-serif;
                    font-size: 14px;
                    font-weight: 600;
                    line-height: 20px;
                    letter-spacing: -0.204px;
                    text-decoration: none;
                    transition: background-color 0.2s;
                  }
                  .discussion-view-all-btn:hover {
                    background-color: #1a1a1f;
                  }
                  @media (min-width: 640px) {
                    .discussion-empty {
                      gap: 24px;
                      padding: 32px 24px;
                      min-height: 240px;
                    }
                    .discussion-empty :global(.discussion-empty-image) {
                      width: 200px;
                    }
                    .discussion-empty-title {
                      font-size: 24px;
                      line-height: 30px;
                    }
                    .discussion-create-btn {
                      padding: 14px 28px;
                      font-size: 16px;
                      line-height: 22px;
                    }
                    .discussion-cards-grid {
                      flex-direction: row;
                      flex-wrap: wrap;
                      gap: 20px;
                    }
                    .discussion-card {
                      gap: 10px;
                      padding: 20px 24px 26px;
                      min-width: calc(50% - 10px);
                      max-width: calc(50% - 10px);
                    }
                    .discussion-card-title {
                      font-size: 24px;
                      line-height: 28px;
                    }
                    .discussion-card-content {
                      font-size: 17px;
                      line-height: 22px;
                    }
                    .discussion-card-tag {
                      font-size: 14px;
                      line-height: 20px;
                      padding: 4px 8px;
                      border-radius: 8px;
                    }
                    .discussion-card-author {
                      font-size: 16px;
                      line-height: 22px;
                    }
                    .discussion-card-meta {
                      font-size: 15px;
                      line-height: 22px;
                    }
                    .discussion-card-avatar {
                      width: 24px;
                      height: 24px;
                      font-size: 12px;
                    }
                    .discussion-buttons {
                      flex-direction: row;
                      justify-content: space-between;
                    }
                    .discussion-view-all-btn {
                      padding: 14px 20px;
                      font-size: 16px;
                      line-height: 22px;
                    }
                  }
                  @media (min-width: 768px) {
                    .discussion-empty {
                      padding: 40px;
                      min-height: 265px;
                    }
                    .discussion-empty :global(.discussion-empty-image) {
                      width: 232px;
                    }
                    .discussion-empty-title {
                      font-size: 28px;
                      line-height: 32px;
                    }
                    .discussion-create-btn {
                      padding: 16px 32px;
                      font-size: 17px;
                      line-height: 24px;
                    }
                    .discussion-card-title {
                      font-size: 28px;
                      line-height: 32px;
                    }
                    .discussion-card-content {
                      font-size: 20px;
                      line-height: 24px;
                    }
                    .discussion-card-tag {
                      font-size: 15px;
                      line-height: 22px;
                    }
                    .discussion-card-author {
                      font-size: 18px;
                      line-height: 24px;
                    }
                    .discussion-card-meta {
                      font-size: 17px;
                      line-height: 24px;
                    }
                    .discussion-view-all-btn {
                      padding: 16px 24px;
                      font-size: 17px;
                      line-height: 24px;
                    }
                  }
                `}</style>
              </div>
            )}

            {activeTab === 'leaderboard' && (
              <div className="leaderboard-section">
                {/* Table Header - hidden on mobile */}
                <div className="leaderboard-header">
                  <span>Position</span>
                  <span>Participant</span>
                  <span className="text-right">Points</span>
                </div>

                {/* Table Body */}
                <div className="leaderboard-body">
                  {leaderboardLoading ? (
                    <p className="text-gray-400 py-8 text-center">Loading leaderboard...</p>
                  ) : competitionLeaderboard.length === 0 ? (
                    <p className="text-gray-400 py-8 text-center">
                      No scored participants yet. Entries will appear after registration.
                    </p>
                  ) : (
                    competitionLeaderboard.map((entry) => (
                      <div key={entry.position} className="leaderboard-row">
                        <div className="leaderboard-position">
                          <span className="leaderboard-position-number">{entry.position}</span>
                          {entry.position === 1 && (
                            <div className="leaderboard-medal" style={{ backgroundColor: '#ffd900' }} />
                          )}
                          {entry.position === 2 && (
                            <div className="leaderboard-medal" style={{ backgroundColor: '#a1a1a1' }} />
                          )}
                          {entry.position === 3 && (
                            <div className="leaderboard-medal" style={{ backgroundColor: '#bc6d00' }} />
                          )}
                        </div>
                        <div className="leaderboard-participant">
                          <div className="leaderboard-avatar">
                            {entry.avatar ? (
                              <img
                                src={entry.avatar}
                                alt=""
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                            )}
                          </div>
                          <span className="leaderboard-name">{entry.username?.trim() || entry.name}</span>
                        </div>
                        <span className="leaderboard-score">
                          {formatCompetitionScoreValue(entry.score, competition?.scoringMode)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
                
                <style jsx>{`
                  .leaderboard-section {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    width: 100%;
                  }
                  .leaderboard-header {
                    display: none;
                    grid-template-columns: minmax(50px, 80px) 1fr minmax(50px, 70px);
                    padding: 0 12px;
                    margin-bottom: 4px;
                    width: 100%;
                    color: rgba(255, 255, 255, 0.56);
                    font-size: 12px;
                    font-weight: 500;
                    line-height: 24px;
                    text-transform: uppercase;
                  }
                  .leaderboard-body {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    width: 100%;
                  }
                  .leaderboard-row {
                    display: grid;
                    grid-template-columns: minmax(40px, 50px) 1fr minmax(40px, 60px);
                    align-items: center;
                    padding: 10px 12px;
                    min-height: 52px;
                    background-color: rgba(0, 0, 0, 0.56);
                    border-radius: 8px;
                    gap: 8px;
                  }
                  .leaderboard-position {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 3px;
                  }
                  .leaderboard-position-number {
                    color: #FFF;
                    font-size: 18px;
                    font-weight: 500;
                    line-height: 22px;
                  }
                  .leaderboard-medal {
                    width: 10px;
                    height: 4px;
                    border-radius: 8px;
                  }
                  .leaderboard-participant {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    min-width: 0;
                  }
                  .leaderboard-avatar {
                    width: 32px;
                    height: 32px;
                    min-width: 32px;
                    border-radius: 10px;
                    background-color: rgba(255, 255, 255, 0.1);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: rgba(255, 255, 255, 0.4);
                  }
                  .leaderboard-name {
                    color: rgba(255, 255, 255, 0.56);
                    font-size: 14px;
                    font-weight: 500;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                  }
                  .leaderboard-score {
                    color: #FFF;
                    font-size: 14px;
                    font-weight: 500;
                    text-align: right;
                  }
                  @media (min-width: 640px) {
                    .leaderboard-section {
                      gap: 20px;
                    }
                    .leaderboard-header {
                      display: grid;
                      grid-template-columns: minmax(80px, 150px) 1fr minmax(60px, 80px);
                      padding: 0 20px;
                      font-size: 13px;
                    }
                    .leaderboard-body {
                      gap: 16px;
                    }
                    .leaderboard-row {
                      grid-template-columns: minmax(80px, 150px) 1fr minmax(60px, 80px);
                      padding: 10px 20px;
                      min-height: 56px;
                      gap: 12px;
                    }
                    .leaderboard-position-number {
                      font-size: 20px;
                      line-height: 24px;
                    }
                    .leaderboard-medal {
                      width: 12px;
                      height: 5px;
                    }
                    .leaderboard-participant {
                      gap: 12px;
                    }
                    .leaderboard-avatar {
                      width: 36px;
                      height: 36px;
                      min-width: 36px;
                    }
                    .leaderboard-name {
                      font-size: 17px;
                    }
                    .leaderboard-score {
                      font-size: 17px;
                    }
                  }
                  @media (min-width: 768px) {
                    .leaderboard-section {
                      gap: 24px;
                    }
                    .leaderboard-header {
                      grid-template-columns: 260px 1fr 100px;
                      padding: 0 24px;
                      margin-bottom: 10px;
                      font-size: 14px;
                      line-height: 28px;
                    }
                    .leaderboard-body {
                      gap: 24px;
                    }
                    .leaderboard-row {
                      grid-template-columns: 260px 1fr 100px;
                      padding: 10px 24px;
                      min-height: 61px;
                    }
                    .leaderboard-position-number {
                      font-size: 24px;
                      line-height: 28px;
                    }
                    .leaderboard-participant {
                      gap: 16px;
                    }
                    .leaderboard-avatar {
                      width: 40px;
                      height: 40px;
                      min-width: 40px;
                      border-radius: 12px;
                    }
                    .leaderboard-name {
                      font-size: 20px;
                    }
                    .leaderboard-score {
                      font-size: 20px;
                    }
                  }
                `}</style>
              </div>
            )}

            {activeTab === 'team' && (
              <div className="team-section">
                {/* Header Card */}
                <div className="team-header-card">
                  <div className="team-header-info">
                    <div className="team-header-icon">
                      <Image src="/new-icons/teamandaccess.svg" alt="" width={24} height={24} style={{ opacity: 0.9 }} />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <h3 className="team-header-title">Team & access</h3>
                      <p className="team-header-desc">Manage access, roles, and collaboration settings.</p>
                    </div>
                  </div>
                  <div className="team-header-buttons">
                    <button className="team-settings-btn" onClick={() => setIsSettingsModalOpen(true)}>
                      <Image src="/new-icons/settings.svg" alt="" width={16} height={16} />
                      <span>Settings</span>
                    </button>
                    <button className="team-invite-btn" onClick={() => setIsInviteModalOpen(true)}>
                      <Image src="/new-icons/invite.svg" alt="" width={18} height={18} />
                      <span>Invite</span>
                    </button>
                  </div>
                </div>

                {/* Stats Cards */}
                <div className="team-stats-grid">
                  <div className="team-stat-card">
                    <div className="flex flex-col gap-1">
                      <span className="team-stat-label">Participants</span>
                      <span className="team-stat-value">{teamMembers.length}</span>
                    </div>
                    <div className="team-stat-icon">
                      <Image src="/new-icons/teamandaccess.svg" alt="" width={24} height={24} />
                    </div>
                  </div>
                  <div className="team-stat-card">
                    <div className="flex flex-col gap-1">
                      <span className="team-stat-label">Online</span>
                      <div className="flex items-center gap-2">
                        <span className="team-stat-value">{teamMembers.filter(m => m.status === 'online').length}</span>
                        {teamMembers.filter(m => m.status === 'online').length > 0 && (
                          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                        )}
                      </div>
                    </div>
                    <div className="team-stat-icon">
                      <Image src="/new-icons/online.svg" alt="" width={24} height={24} />
                    </div>
                  </div>
                  <div className="team-stat-card">
                    <div className="flex flex-col gap-1">
                      <span className="team-stat-label">Invited</span>
                      <span className="team-stat-value">{pendingInvitations.length}</span>
                    </div>
                    <div className="team-stat-icon">
                      <Image src="/new-icons/invitations.svg" alt="" width={24} height={24} />
                    </div>
                  </div>
                </div>
                
                <style jsx>{`
                  .team-section {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    width: 100%;
                  }
                  .team-header-card {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    background-color: #161218;
                    border-radius: 8px;
                    padding: 16px;
                  }
                  .team-header-info {
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                  }
                  .team-header-icon {
                    width: 40px;
                    height: 40px;
                    min-width: 40px;
                    border-radius: 12px;
                    background: linear-gradient(135deg, rgba(142, 81, 255, 0.15) 0%, rgba(101, 83, 201, 0.15) 100%);
                    border: 1px solid rgba(142, 81, 255, 0.2);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                  }
                  .team-header-title {
                    font-family: Inter, sans-serif;
                    font-size: 16px;
                    font-weight: 600;
                    color: #FFF;
                    letter-spacing: -0.36px;
                    line-height: 22px;
                    margin: 0;
                  }
                  .team-header-desc {
                    font-family: Inter, sans-serif;
                    font-size: 13px;
                    font-weight: 400;
                    color: #71717a;
                    letter-spacing: -0.14px;
                    line-height: 18px;
                    margin: 0;
                  }
                  .team-header-buttons {
                    display: flex;
                    gap: 8px;
                    width: 100%;
                  }
                  .team-settings-btn, .team-invite-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    border-radius: 8px;
                    padding: 10px 14px;
                    cursor: pointer;
                    transition: all 0.2s;
                    flex: 1;
                    font-family: Inter, sans-serif;
                    font-size: 13px;
                    font-weight: 500;
                    letter-spacing: -0.14px;
                    line-height: 18px;
                  }
                  .team-settings-btn {
                    background-color: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    color: #d4d4d8;
                  }
                  .team-settings-btn:hover {
                    background-color: rgba(255, 255, 255, 0.08);
                  }
                  .team-invite-btn {
                    background-color: #FFF;
                    border: none;
                    color: #09090b;
                  }
                  .team-invite-btn:hover {
                    background-color: #f4f4f5;
                  }
                  .team-stats-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 12px;
                    width: 100%;
                  }
                  .team-stat-card {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background-color: #161218;
                    border-radius: 8px;
                    padding: 16px;
                    min-height: 76px;
                  }
                  .team-stat-label {
                    font-family: Inter, sans-serif;
                    font-size: 10px;
                    font-weight: 600;
                    color: #71717a;
                    letter-spacing: 0.55px;
                    line-height: 14px;
                    text-transform: uppercase;
                  }
                  .team-stat-value {
                    font-family: Inter, sans-serif;
                    font-size: 22px;
                    font-weight: 700;
                    color: #FFF;
                    letter-spacing: -0.28px;
                    line-height: 28px;
                  }
                  .team-stat-icon {
                    width: 40px;
                    height: 40px;
                    border-radius: 12px;
                    background-color: rgba(101, 83, 201, 0.12);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                  }
                  @media (min-width: 640px) {
                    .team-section {
                      gap: 20px;
                    }
                    .team-header-card {
                      flex-direction: row;
                      align-items: center;
                      justify-content: space-between;
                      padding: 20px 24px;
                    }
                    .team-header-info {
                      gap: 16px;
                    }
                    .team-header-icon {
                      width: 46px;
                      height: 46px;
                      min-width: 46px;
                      border-radius: 14px;
                    }
                    .team-header-title {
                      font-size: 18px;
                      line-height: 24px;
                    }
                    .team-header-desc {
                      font-size: 14px;
                      line-height: 20px;
                    }
                    .team-header-buttons {
                      width: auto;
                      gap: 12px;
                    }
                    .team-settings-btn, .team-invite-btn {
                      flex: none;
                      padding: 10px 16px;
                      font-size: 14px;
                      line-height: 20px;
                      border-radius: 10px;
                    }
                    .team-stats-grid {
                      grid-template-columns: repeat(3, 1fr);
                      gap: 16px;
                    }
                    .team-stat-card {
                      padding: 20px 24px;
                      min-height: 94px;
                    }
                    .team-stat-label {
                      font-size: 11px;
                      line-height: 16px;
                    }
                    .team-stat-value {
                      font-size: 28px;
                      line-height: 36px;
                    }
                    .team-stat-icon {
                      width: 48px;
                      height: 48px;
                      border-radius: 14px;
                    }
                  }
                  .team-table-container {
                    display: flex;
                    flex-direction: column;
                    width: 100%;
                    background-color: #161218;
                    border-radius: 8px;
                    overflow: hidden;
                  }
                  .team-table-tabs-wrapper {
                    display: flex;
                    align-items: center;
                    justify-content: flex-start;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                    padding: 12px 16px;
                    overflow-x: auto;
                  }
                  .team-table-tabs {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    background-color: rgba(0, 0, 0, 0.24);
                    border-radius: 10px;
                    padding: 4px;
                  }
                  .team-table-tab {
                    font-family: Inter, sans-serif;
                    font-size: 12px;
                    font-weight: 500;
                    color: #a4a4b2;
                    letter-spacing: -0.14px;
                    line-height: 18px;
                    background: transparent;
                    border: none;
                    border-radius: 8px;
                    padding: 6px 12px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    white-space: nowrap;
                  }
                  .team-table-tab.active {
                    background: #FFF;
                    color: #0a0a0b;
                  }
                  .team-table-header {
                    display: none;
                    align-items: center;
                    background-color: rgba(0, 0, 0, 0.16);
                    padding: 0 16px;
                    height: 44px;
                    font-family: Inter, sans-serif;
                    font-size: 10px;
                    font-weight: 600;
                    color: #71717a;
                    letter-spacing: 0.55px;
                    line-height: 14px;
                    text-transform: uppercase;
                  }
                  .team-table-col-checkbox {
                    width: 40px;
                    display: flex;
                    justify-content: center;
                  }
                  .team-checkbox {
                    width: 16px;
                    height: 16px;
                    border: 1.5px solid #3f3f46;
                    border-radius: 4px;
                  }
                  .team-table-col-name {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    flex: 1;
                    min-width: 0;
                  }
                  .team-table-col-role {
                    width: auto;
                    flex-shrink: 0;
                  }
                  .team-table-col-status {
                    width: 120px;
                    font-family: Inter, sans-serif;
                    font-size: 12px;
                    font-weight: 400;
                    letter-spacing: -0.13px;
                    line-height: 16px;
                  }
                  .team-table-col-activity {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                  }
                  .team-table-empty {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 32px 16px;
                    color: #71717a;
                    font-family: Inter, sans-serif;
                    font-size: 13px;
                    text-align: center;
                  }
                  .team-table-row {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 8px;
                    padding: 12px 16px;
                  }
                  .team-table-row.alt {
                    background-color: rgba(0, 0, 0, 0.2);
                    border-radius: 8px;
                    margin: 0 8px;
                  }
                  .team-member-avatar {
                    width: 36px;
                    height: 36px;
                    min-width: 36px;
                    border-radius: 50%;
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    position: relative;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #FFF;
                    font-family: Inter, sans-serif;
                    font-size: 13px;
                    font-weight: 600;
                    overflow: hidden;
                  }
                  .team-member-status-dot {
                    position: absolute;
                    bottom: 0px;
                    right: 0px;
                    width: 9px;
                    height: 9px;
                    border-radius: 50%;
                    border: 2px solid #161218;
                  }
                  .team-member-name {
                    font-family: Inter, sans-serif;
                    font-size: 13px;
                    font-weight: 500;
                    letter-spacing: -0.14px;
                    line-height: 18px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                  }
                  .team-member-email {
                    font-family: Inter, sans-serif;
                    font-size: 11px;
                    font-weight: 400;
                    color: #71717a;
                    letter-spacing: -0.12px;
                    line-height: 14px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                  }
                  .team-role-badge {
                    display: inline-block;
                    border: 1px solid;
                    border-radius: 6px;
                    padding: 3px 8px;
                    font-family: Inter, sans-serif;
                    font-size: 11px;
                    font-weight: 500;
                    letter-spacing: -0.12px;
                    line-height: 14px;
                  }
                  .team-activity-text {
                    font-family: Inter, sans-serif;
                    font-size: 12px;
                    font-weight: 400;
                    color: #71717a;
                    letter-spacing: -0.12px;
                    line-height: 16px;
                  }
                  .team-more-btn {
                    background: none;
                    border: none;
                    padding: 4px;
                    cursor: pointer;
                    opacity: 0.5;
                  }
                  @media (min-width: 640px) {
                    .team-table-tabs-wrapper {
                      padding: 16px 24px;
                    }
                    .team-table-tab {
                      font-size: 14px;
                      line-height: 20px;
                      padding: 8px 16px;
                    }
                    .team-table-header {
                      display: flex;
                      padding: 0 24px;
                      height: 48px;
                      font-size: 11px;
                      line-height: 16px;
                    }
                    .team-table-col-checkbox {
                      width: 48px;
                    }
                    .team-table-col-name {
                      width: 280px;
                      flex: none;
                      gap: 12px;
                    }
                    .team-table-col-role {
                      width: 140px;
                    }
                    .team-table-empty {
                      padding: 48px 24px;
                      font-size: 14px;
                    }
                    .team-table-row {
                      flex-wrap: nowrap;
                      padding: 0 24px;
                      height: 72px;
                      gap: 0;
                    }
                    .team-member-avatar {
                      width: 40px;
                      height: 40px;
                      min-width: 40px;
                      font-size: 14px;
                    }
                    .team-member-status-dot {
                      width: 10px;
                      height: 10px;
                    }
                    .team-member-name {
                      font-size: 14px;
                      line-height: 20px;
                    }
                    .team-member-email {
                      font-size: 12px;
                      line-height: 16px;
                    }
                    .team-role-badge {
                      padding: 4px 12px;
                      font-size: 12px;
                      line-height: 16px;
                    }
                  }
                  @media (min-width: 768px) {
                    .team-table-col-name {
                      width: 300px;
                    }
                    .team-table-col-role {
                      width: 160px;
                    }
                    .team-table-col-status {
                      width: 140px;
                      font-size: 13px;
                      line-height: 18px;
                    }
                  }
                  @media (min-width: 1024px) {
                    .team-table-col-name {
                      width: 320px;
                    }
                  }
                `}</style>

                {/* Table Container */}
                <div className="team-table-container">
                  {/* Table Header with Tabs */}
                  <div className="team-table-tabs-wrapper">
                    <div className="team-table-tabs">
                      <button
                        onClick={() => setTeamSubTab('members')}
                        className={`team-table-tab ${teamSubTab === 'members' ? 'active' : ''}`}
                      >
                        All participants
                      </button>
                      <button
                        onClick={() => setTeamSubTab('invitations')}
                        className={`team-table-tab ${teamSubTab === 'invitations' ? 'active' : ''}`}
                      >
                        <span className="hidden sm:inline">Sent </span>invitations
                      </button>
                    </div>
                  </div>

                  {/* Content based on active sub-tab */}
                  {teamSubTab === 'members' ? (
                    <>
                      {/* Table Header Row - hidden on mobile */}
                      <div className="team-table-header hidden sm:flex">
                        <div className="team-table-col-checkbox">
                          <div className="team-checkbox" />
                        </div>
                        <span className="team-table-col-name">First name</span>
                        <span className="team-table-col-role">Role</span>
                        <span className="team-table-col-status hidden md:block">Status</span>
                        <span className="team-table-col-activity hidden lg:block">Last activity</span>
                      </div>

                      {/* Table Rows */}
                      {teamMembers.length === 0 ? (
                        <div className="team-table-empty">
                          No participants yet. Click &quot;Join competition&quot; to join the team.
                        </div>
                      ) : (
                    teamMembers.map((member, index) => {
                      const roleColors: Record<string, { bg: string; border: string; text: string }> = {
                        leader: { bg: 'rgba(173, 70, 255, 0.12)', border: 'rgba(173, 70, 255, 0.25)', text: '#c084fc' },
                        editor: { bg: 'rgba(59, 130, 246, 0.12)', border: 'rgba(59, 130, 246, 0.25)', text: '#60a5fa' },
                        developer: { bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.25)', text: '#34d399' },
                        mentor: { bg: 'rgba(113, 113, 122, 0.12)', border: 'rgba(113, 113, 122, 0.25)', text: '#a1a1aa' },
                      }
                      const roleLabels: Record<string, string> = {
                        leader: 'Leader',
                        editor: 'Editor',
                        developer: 'Developer',
                        mentor: 'Mentor',
                      }
                      const statusColors: Record<string, string> = {
                        online: '#34d399',
                        offline: '#71717a',
                        meeting: '#f472b6',
                        away: '#fbbf24',
                      }
                      const statusLabels: Record<string, string> = {
                        online: 'Online',
                        offline: 'Offline',
                        meeting: 'In a meeting',
                        away: 'Unavailable',
                      }
                      const roleColor = roleColors[member.role] || roleColors.developer
                      
                      return (
                        <div key={member.id} className={`team-table-row ${index % 2 === 1 ? 'alt' : ''}`}>
                          <div className="team-table-col-checkbox hidden sm:flex">
                            <div className="team-checkbox" />
                          </div>
                          <div className="team-table-col-name">
                            <div className="team-member-avatar" style={{ backgroundColor: member.avatarColor || 'rgba(255, 255, 255, 0.1)' }}>
                              {member.name.charAt(0).toUpperCase()}
                              <div className="team-member-status-dot" style={{ backgroundColor: statusColors[member.status] || '#71717a' }} />
                            </div>
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <span className="team-member-name" style={{ color: member.role === 'leader' ? '#34d399' : '#FFF' }}>
                                {member.name}
                              </span>
                              <span className="team-member-email">{member.email}</span>
                            </div>
                          </div>
                          <div className="team-table-col-role">
                            <span className="team-role-badge" style={{ backgroundColor: roleColor.bg, borderColor: roleColor.border, color: roleColor.text }}>
                              {roleLabels[member.role] || member.role}
                            </span>
                          </div>
                          <div className="team-table-col-status hidden md:block">
                            <span style={{ color: statusColors[member.status] || '#71717a' }}>
                              {statusLabels[member.status] || member.status}
                            </span>
                          </div>
                          <div className="team-table-col-activity hidden lg:flex">
                            <div className="flex items-center gap-1.5">
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <circle cx="6" cy="6" r="5.25" stroke="#71717a" strokeWidth="1.5"/>
                                <path d="M6 3V6L8 7.5" stroke="#71717a" strokeWidth="1.5" strokeLinecap="round"/>
                              </svg>
                              <span className="team-activity-text">{member.lastActivity}</span>
                            </div>
                            <button className="team-more-btn">
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <circle cx="8" cy="3" r="1.5" fill="#71717a"/>
                                <circle cx="8" cy="8" r="1.5" fill="#71717a"/>
                                <circle cx="8" cy="13" r="1.5" fill="#71717a"/>
                              </svg>
                            </button>
                          </div>
                        </div>
                      )
                    })
                      )}
                    </>
                  ) : (
                    /* Invitations Tab Content - Figma Design */
                    <div className="flex flex-col" style={{ padding: '16px 24px 24px' }}>
                      {pendingInvitations.length === 0 ? (
                        <div
                          className="flex flex-col items-center justify-center gap-3"
                          style={{
                            padding: '48px 24px',
                          }}
                        >
                          <Image 
                            src="/new-icons/invitations.svg" 
                            alt="" 
                            width={48} 
                            height={48}
                            style={{ opacity: 0.3 }}
                          />
                          <span
                            style={{
                              color: '#71717a',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              letterSpacing: '-0.14px',
                            }}
                          >
                            No invitations sent
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {pendingInvitations.map((invitation) => {
                            const roleLabels: Record<string, string> = {
                              leader: 'Leader',
                              editor: 'Editor',
                              developer: 'Developer',
                              mentor: 'Mentor',
                            }
                            
                            return (
                              <div
                                key={invitation.id}
                                className="flex items-center justify-between"
                                style={{
                                  backgroundColor: 'rgba(0, 0, 0, 0.24)',
                                  borderRadius: '12px',
                                  padding: '16px 20px',
                                }}
                              >
                                <div className="flex items-center gap-4">
                                  <div
                                    style={{
                                      width: '40px',
                                      height: '40px',
                                      borderRadius: '50%',
                                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                      border: '1px solid rgba(255, 255, 255, 0.08)',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    <Image 
                                      src="/new-icons/invitations.svg" 
                                      alt="" 
                                      width={18} 
                                      height={18}
                                      style={{ opacity: 0.6 }}
                                    />
                                  </div>
                                  <div className="flex flex-col gap-0.5">
                                    <span
                                      style={{
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '14px',
                                        fontWeight: 500,
                                        color: '#FFF',
                                        letterSpacing: '-0.14px',
                                        lineHeight: '20px',
                                      }}
                                    >
                                      {invitation.email}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <span
                                        style={{
                                          fontFamily: 'Inter, sans-serif',
                                          fontSize: '12px',
                                          fontWeight: 400,
                                          color: '#71717a',
                                          letterSpacing: '-0.12px',
                                          lineHeight: '16px',
                                        }}
                                      >
                                        Invited as
                                      </span>
                                      <span
                                        style={{
                                          fontFamily: 'Inter, sans-serif',
                                          fontSize: '12px',
                                          fontWeight: 500,
                                          color: '#a1a1aa',
                                          letterSpacing: '-0.12px',
                                          lineHeight: '16px',
                                        }}
                                      >
                                        {roleLabels[invitation.role]}
                                      </span>
                                      <span style={{ color: '#52525b', fontSize: '12px' }}>•</span>
                                      <span
                                        style={{
                                          fontFamily: 'Inter, sans-serif',
                                          fontSize: '12px',
                                          fontWeight: 400,
                                          color: '#71717a',
                                          letterSpacing: '-0.12px',
                                          lineHeight: '16px',
                                        }}
                                      >
                                        {getTimeSinceInvite(invitation.sentAt)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span
                                    style={{
                                      backgroundColor: 'rgba(251, 191, 36, 0.12)',
                                      border: '1px solid rgba(251, 191, 36, 0.25)',
                                      borderRadius: '6px',
                                      padding: '4px 12px',
                                      fontFamily: 'Inter, sans-serif',
                                      fontSize: '12px',
                                      fontWeight: 500,
                                      color: '#fbbf24',
                                      letterSpacing: '-0.12px',
                                      lineHeight: '16px',
                                    }}
                                  >
                                    Pending
                                  </span>
                                  <button
                                    onClick={() => handleCancelInvitation(invitation.id)}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      fontFamily: 'Inter, sans-serif',
                                      fontSize: '13px',
                                      fontWeight: 500,
                                      color: '#f472b6',
                                      letterSpacing: '-0.13px',
                                      lineHeight: '18px',
                                      cursor: 'pointer',
                                      padding: '4px 8px',
                                      borderRadius: '6px',
                                      transition: 'all 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.backgroundColor = 'rgba(244, 114, 182, 0.1)'
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.backgroundColor = 'transparent'
                                    }}
                                  >
                                    Cancel
                                  </button>
                                  <div style={{ width: '1px', height: '16px', backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />
                                  <button
                                    onClick={() => handleResendInvitation(invitation.id)}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      fontFamily: 'Inter, sans-serif',
                                      fontSize: '13px',
                                      fontWeight: 500,
                                      color: '#71717a',
                                      letterSpacing: '-0.13px',
                                      lineHeight: '18px',
                                      cursor: 'pointer',
                                      padding: '4px 8px',
                                      borderRadius: '6px',
                                      transition: 'all 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                                      e.currentTarget.style.color = '#a1a1aa'
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.backgroundColor = 'transparent'
                                      e.currentTarget.style.color = '#71717a'
                                    }}
                                  >
                                    Resend
                                  </button>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Pagination - Figma Design */}
                  <div
                    className="flex items-center"
                    style={{
                      borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                      padding: '16px 24px',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <button
                        style={{
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          borderRadius: '8px',
                          padding: '8px 16px',
                          background: 'transparent',
                          cursor: 'pointer',
                          opacity: 0.5,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#71717a',
                            letterSpacing: '-0.13px',
                            lineHeight: '18px',
                          }}
                        >
                          Previous
                        </span>
                      </button>
                      <button
                        style={{
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          borderRadius: '8px',
                          padding: '8px 16px',
                          background: 'transparent',
                          cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent'
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#a1a1aa',
                            letterSpacing: '-0.13px',
                            lineHeight: '18px',
                          }}
                        >
                          Next
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Role Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full">
                  {/* Leader */}
                  <div
                    className="flex flex-col gap-1.5"
                    style={{
                      backgroundColor: '#161218',
                      borderRadius: '12px',
                      padding: '16px',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: '#c084fc',
                        }}
                      />
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: '#71717a',
                          letterSpacing: '-0.12px',
                          lineHeight: '16px',
                        }}
                      >
                        {(() => {
                          const count = teamMembers.filter(m => m.role === 'leader').length
                          return `${count} ${getPluralForm(count, 'person', 'people', 'people')}`
                        })()}
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#FFF',
                        letterSpacing: '-0.15px',
                        lineHeight: '22px',
                      }}
                    >
                      Leader
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '12px',
                        fontWeight: 400,
                        color: '#71717a',
                        letterSpacing: '-0.12px',
                        lineHeight: '16px',
                      }}
                    >
                      Full access
                    </span>
                  </div>

                  {/* Editor */}
                  <div
                    className="flex flex-col gap-1.5"
                    style={{
                      backgroundColor: '#161218',
                      borderRadius: '12px',
                      padding: '16px',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: '#60a5fa',
                        }}
                      />
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: '#71717a',
                          letterSpacing: '-0.12px',
                          lineHeight: '16px',
                        }}
                      >
                        {(() => {
                          const count = teamMembers.filter(m => m.role === 'editor').length
                          return `${count} ${getPluralForm(count, 'person', 'people', 'people')}`
                        })()}
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#FFF',
                        letterSpacing: '-0.15px',
                        lineHeight: '22px',
                      }}
                    >
                      Editor
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '12px',
                        fontWeight: 400,
                        color: '#71717a',
                        letterSpacing: '-0.12px',
                        lineHeight: '16px',
                      }}
                    >
                      Can edit and submit content
                    </span>
                  </div>

                  {/* Developer */}
                  <div
                    className="flex flex-col gap-1.5"
                    style={{
                      backgroundColor: '#161218',
                      borderRadius: '12px',
                      padding: '16px',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: '#34d399',
                        }}
                      />
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: '#71717a',
                          letterSpacing: '-0.12px',
                          lineHeight: '16px',
                        }}
                      >
                        {(() => {
                          const count = teamMembers.filter(m => m.role === 'developer').length
                          return `${count} ${getPluralForm(count, 'person', 'people', 'people')}`
                        })()}
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#FFF',
                        letterSpacing: '-0.15px',
                        lineHeight: '22px',
                      }}
                    >
                      Developer
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '12px',
                        fontWeight: 400,
                        color: '#71717a',
                        letterSpacing: '-0.12px',
                        lineHeight: '16px',
                      }}
                    >
                      Has access to API and dev tools
                    </span>
                  </div>

                  {/* Mentor */}
                  <div
                    className="flex flex-col gap-1.5"
                    style={{
                      backgroundColor: '#161218',
                      borderRadius: '12px',
                      padding: '16px',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: '#71717a',
                        }}
                      />
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: '#71717a',
                          letterSpacing: '-0.12px',
                          lineHeight: '16px',
                        }}
                      >
                        {(() => {
                          const count = teamMembers.filter(m => m.role === 'mentor').length
                          return `${count} ${getPluralForm(count, 'person', 'people', 'people')}`
                        })()}
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '15px',
                        fontWeight: 600,
                        color: '#FFF',
                        letterSpacing: '-0.15px',
                        lineHeight: '22px',
                      }}
                    >
                      Mentor
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '12px',
                        fontWeight: 400,
                        color: '#71717a',
                        letterSpacing: '-0.12px',
                        lineHeight: '16px',
                      }}
                    >
                      View
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* Модальное окно загрузки решения */}
      {competition && (
        <UploadSolutionModal
          competition={competition}
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          onUploadSuccess={() => {
            // Отмечаем что решение загружено
            setHasSolutionSubmitted(true)
            // После успешной загрузки решения показываем окно оценки инструмента
            if (!ratingSubmitted) {
              setRatingMode('tool')
              setShowRatingModal(true)
            }
          }}
        />
      )}

      {/* Модальное окно оценки competitions / инструмента */}
      {competition && (
        <CompetitionRatingModal
          competition={competition}
          isOpen={showRatingModal}
          onClose={() => setShowRatingModal(false)}
          onSubmit={handleRatingSubmit}
          initialData={ratingSubmitted ? ratingForm : undefined}
          isSubmitting={isSubmittingRating}
          mode={ratingMode}
        />
      )}

      {/* Модальное окно invitations в команду */}
      {isInviteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
          onClick={() => setIsInviteModalOpen(false)}
        >
          <div
            className="flex flex-col overflow-hidden"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.94)',
              borderRadius: '8px',
              width: '510px',
              boxShadow: '0px 25px 50px -12px rgba(0, 0, 0, 0.25)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                padding: '20px 24px',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(142, 81, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M2.5 5.83333C2.5 4.72876 3.39543 3.83333 4.5 3.83333H15.5C16.6046 3.83333 17.5 4.72876 17.5 5.83333V14.1667C17.5 15.2712 16.6046 16.1667 15.5 16.1667H4.5C3.39543 16.1667 2.5 15.2712 2.5 14.1667V5.83333Z" stroke="#8e51ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M2.5 6.66667L10 11.6667L17.5 6.66667" stroke="#8e51ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '18px',
                      fontWeight: 500,
                      color: '#FFF',
                      letterSpacing: '-0.44px',
                      lineHeight: '28px',
                    }}
                  >
                    Team invitation
                  </span>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '12px',
                      fontWeight: 400,
                      color: '#71717a',
                      lineHeight: '16px',
                    }}
                  >
                    Send an invitation to join your team
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M15 5L5 15M5 5L15 15" stroke="#71717a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            {/* Content */}
            <div
              className="flex flex-col gap-6"
              style={{ padding: '24px' }}
            >
              {/* Email Input */}
              <div className="flex flex-col gap-2">
                <label
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: '#71717a',
                    lineHeight: '16px',
                  }}
                >
                  Email address
                </label>
                <div
                  className="flex items-center gap-2"
                  style={{
                    backgroundColor: 'rgba(192, 192, 204, 0.16)',
                    borderRadius: '8px',
                    padding: '8px 12px 8px 16px',
                    height: '56px',
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="#6f6f7c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <input
                    type="email"
                    placeholder="Enter email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    style={{
                      flex: 1,
                      backgroundColor: 'transparent',
                      border: 'none',
                      outline: 'none',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '16px',
                      fontWeight: 400,
                      color: '#FFF',
                      letterSpacing: '-0.13px',
                      lineHeight: '24px',
                    }}
                  />
                </div>
              </div>

              {/* Role Selection */}
              <div className="flex flex-col gap-2">
                <label
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: '#71717a',
                    lineHeight: '16px',
                  }}
                >
                  Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'leader', name: 'Leader', desc: 'Full access to everything' },
                    { id: 'editor', name: 'Editor', desc: 'Can edit content' },
                    { id: 'developer', name: 'Developer', desc: 'API access' },
                    { id: 'mentor', name: 'Mentor', desc: 'View' },
                  ].map((role) => (
                    <button
                      key={role.id}
                      onClick={() => setInviteRole(role.id as any)}
                      className="flex flex-col gap-1 text-left transition-all"
                      style={{
                        backgroundColor: inviteRole === role.id ? 'rgba(101, 83, 201, 0.05)' : '#151519',
                        border: inviteRole === role.id ? '1px solid #6553c9' : '1px solid transparent',
                        borderRadius: '14px',
                        padding: '13px',
                        cursor: 'pointer',
                      }}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#FFF',
                            letterSpacing: '-0.15px',
                            lineHeight: '20px',
                          }}
                        >
                          {role.name}
                        </span>
                        {inviteRole === role.id && (
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M11.6667 3.5L5.25 9.91667L2.33333 7" stroke="#6553c9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 400,
                          color: '#71717a',
                          lineHeight: '16px',
                        }}
                      >
                        {role.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Invite Link */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '12px',
                      fontWeight: 500,
                      color: '#71717a',
                      lineHeight: '16px',
                    }}
                  >
                    Invitation link
                  </label>
                  <button
                    onClick={handleGenerateInviteLink}
                    className="flex items-center gap-1.5"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M5 7C5.32588 7.39259 5.74757 7.68975 6.22485 7.86291C6.70213 8.03607 7.21787 8.07935 7.71696 7.98839C8.21604 7.89744 8.68049 7.67552 9.06274 7.34491C9.44499 7.0143 9.73138 6.58697 9.89234 6.10768C10.0533 5.62839 10.0831 5.11458 9.97894 4.62009C9.87481 4.12559 9.64049 3.66818 9.30006 3.29482C8.95963 2.92145 8.52503 2.64584 8.04187 2.49669C7.55871 2.34754 7.0446 2.33011 6.55234 2.44594" stroke="#FFF" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M7 5C6.67412 4.60741 6.25243 4.31025 5.77515 4.13709C5.29787 3.96393 4.78213 3.92065 4.28304 4.01161C3.78396 4.10256 3.31951 4.32448 2.93726 4.65509C2.55501 4.9857 2.26862 5.41303 2.10766 5.89232C1.9467 6.37161 1.91685 6.88542 2.02106 7.37991C2.12519 7.87441 2.35951 8.33182 2.69994 8.70518C3.04037 9.07855 3.47497 9.35416 3.95813 9.50331C4.44129 9.65246 4.9554 9.66989 5.44766 9.55406" stroke="#FFF" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '10px',
                        fontWeight: 400,
                        color: '#FFF',
                        letterSpacing: '0.12px',
                        lineHeight: '15px',
                      }}
                    >
                      Generate link
                    </span>
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className="flex-1"
                    style={{
                      backgroundColor: '#151519',
                      borderRadius: '10px',
                      padding: '9px 13px',
                      height: '34px',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '12px',
                        fontWeight: 400,
                        color: '#6f6f7c',
                        lineHeight: '16px',
                      }}
                    >
                      {inviteLink || 'https://hackplatform.com/invite/...'}
                    </span>
                  </div>
                  <button
                    onClick={handleCopyInviteLink}
                    style={{
                      width: '34px',
                      height: '34px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      borderRadius: '10px',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <rect x="5.33333" y="5.33333" width="9.33333" height="9.33333" rx="2" stroke="#a4a4b2" strokeWidth="1.33"/>
                      <path d="M3.33333 10.6667H2.66667C1.93029 10.6667 1.33333 10.0697 1.33333 9.33333V2.66667C1.33333 1.93029 1.93029 1.33333 2.66667 1.33333H9.33333C10.0697 1.33333 10.6667 1.93029 10.6667 2.66667V3.33333" stroke="#a4a4b2" strokeWidth="1.33"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              className="flex items-center justify-end gap-3"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.48)',
                padding: '16px 24px',
              }}
            >
              <button
                onClick={() => setIsInviteModalOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px 16px',
                }}
              >
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#6f6f7c',
                    letterSpacing: '-0.15px',
                    lineHeight: '20px',
                  }}
                >
                  Close
                </span>
              </button>
              <button
                onClick={handleSendInvite}
                className="flex items-center gap-2"
                style={{
                  background: 'linear-gradient(-19deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  borderRadius: '10px',
                  padding: '8px 16px',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 8H14M14 8L9.33333 3.33333M14 8L9.33333 12.6667" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#FFF',
                    letterSpacing: '-0.15px',
                    lineHeight: '20px',
                  }}
                >
                  Save
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно настроек команды */}
      {isSettingsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(6px)' }}
          onClick={() => setIsSettingsModalOpen(false)}
        >
          <div
            className="flex flex-col overflow-hidden"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.94)',
              borderRadius: '8px',
              width: '672px',
              height: '656px',
              boxShadow: '0px 25px 50px -12px rgba(0, 0, 0, 0.25)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.94)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                padding: '0 24px',
                height: '85px',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    backgroundColor: '#1a1a1a',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 12.5C11.3807 12.5 12.5 11.3807 12.5 10C12.5 8.61929 11.3807 7.5 10 7.5C8.61929 7.5 7.5 8.61929 7.5 10C7.5 11.3807 8.61929 12.5 10 12.5Z" stroke="#71717a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16.1667 12.5C16.0557 12.7513 16.0227 13.0302 16.0721 13.3005C16.1214 13.5708 16.2508 13.8203 16.4417 14.0167L16.4917 14.0667C16.6466 14.2215 16.7695 14.4053 16.8534 14.6076C16.9373 14.8099 16.9805 15.0268 16.9805 15.2458C16.9805 15.4649 16.9373 15.6817 16.8534 15.884C16.7695 16.0863 16.6466 16.2702 16.4917 16.425C16.3368 16.5799 16.153 16.7028 15.9507 16.7867C15.7484 16.8706 15.5316 16.9138 15.3125 16.9138C15.0934 16.9138 14.8766 16.8706 14.6743 16.7867C14.472 16.7028 14.2882 16.5799 14.1333 16.425L14.0833 16.375C13.887 16.1841 13.6374 16.0547 13.3671 16.0054C13.0968 15.9561 12.818 15.989 12.5667 16.1C12.3203 16.2056 12.111 16.3813 11.9648 16.6046C11.8186 16.828 11.7415 17.0896 11.7417 17.3567V17.5C11.7417 17.942 11.566 18.366 11.2535 18.6785C10.941 18.991 10.517 19.1667 10.075 19.1667C9.63304 19.1667 9.20912 18.991 8.89656 18.6785C8.58399 18.366 8.40833 17.942 8.40833 17.5V17.4167C8.40308 17.1425 8.31729 16.8761 8.16128 16.6509C8.00527 16.4257 7.78593 16.2515 7.53167 16.15C7.28037 16.039 7.00155 16.0061 6.73125 16.0554C6.46095 16.1047 6.21139 16.2341 6.015 16.425L5.965 16.475C5.81012 16.6299 5.62632 16.7528 5.42403 16.8367C5.22173 16.9206 5.00488 16.9638 4.78583 16.9638C4.56679 16.9638 4.34994 16.9206 4.14764 16.8367C3.94534 16.7528 3.76155 16.6299 3.60667 16.475C3.4518 16.3201 3.32886 16.1363 3.24497 15.934C3.16108 15.7317 3.11793 15.5149 3.11793 15.2958C3.11793 15.0768 3.16108 14.86 3.24497 14.6577C3.32886 14.4554 3.4518 14.2715 3.60667 14.1167L3.65667 14.0667C3.84757 13.8703 3.97695 13.6208 4.02625 13.3505C4.07556 13.0802 4.04266 12.8013 3.93167 12.55C3.82608 12.3036 3.65036 12.0943 3.42702 11.9481C3.20368 11.8019 2.94213 11.7248 2.675 11.725H2.5C2.05797 11.725 1.63405 11.5493 1.32149 11.2368C1.00893 10.9242 0.833333 10.5003 0.833333 10.0583C0.833333 9.61631 1.00893 9.19239 1.32149 8.87982C1.63405 8.56726 2.05797 8.39167 2.5 8.39167H2.58333C2.85752 8.38642 3.12391 8.30063 3.34911 8.14462C3.57431 7.98861 3.74852 7.76927 3.85 7.515C3.96099 7.2637 3.99389 6.98488 3.94459 6.71458C3.89528 6.44428 3.76589 6.19472 3.575 5.99833L3.525 5.94833C3.37013 5.79346 3.24719 5.60966 3.1633 5.40736C3.07941 5.20507 3.03627 4.98821 3.03627 4.76917C3.03627 4.55013 3.07941 4.33327 3.1633 4.13098C3.24719 3.92868 3.37013 3.74488 3.525 3.59C3.67988 3.43513 3.86368 3.31219 4.06598 3.2283C4.26827 3.14441 4.48513 3.10126 4.70417 3.10126C4.92321 3.10126 5.14006 3.14441 5.34236 3.2283C5.54466 3.31219 5.72845 3.43513 5.88333 3.59L5.93333 3.64C6.12972 3.83089 6.37928 3.96028 6.64958 4.00958C6.91988 4.05889 7.1987 4.02599 7.45 3.915H7.5C7.74641 3.80941 7.95574 3.63369 8.10192 3.41035C8.2481 3.18701 8.32524 2.92546 8.325 2.65833V2.5C8.325 2.05797 8.5006 1.63405 8.81316 1.32149C9.12572 1.00893 9.54964 0.833333 9.99167 0.833333C10.4337 0.833333 10.8576 1.00893 11.1702 1.32149C11.4827 1.63405 11.6583 2.05797 11.6583 2.5V2.58333C11.6581 2.85046 11.7352 3.11201 11.8814 3.33535C12.0276 3.55869 12.2369 3.73441 12.4833 3.84C12.7346 3.95099 13.0135 3.98389 13.2838 3.93459C13.5541 3.88528 13.8036 3.75589 14 3.565L14.05 3.515C14.2049 3.36013 14.3887 3.23719 14.591 3.1533C14.7933 3.06941 15.0101 3.02626 15.2292 3.02626C15.4482 3.02626 15.6651 3.06941 15.8674 3.1533C16.0697 3.23719 16.2535 3.36013 16.4083 3.515C16.5632 3.66988 16.6862 3.85368 16.7701 4.05597C16.8539 4.25827 16.8971 4.47513 16.8971 4.69417C16.8971 4.91321 16.8539 5.13006 16.7701 5.33236C16.6862 5.53466 16.5632 5.71845 16.4083 5.87333L16.3583 5.92333C16.1674 6.11972 16.0381 6.36928 15.9887 6.63958C15.9394 6.90988 15.9723 7.1887 16.0833 7.44V7.5C16.189 7.74641 16.3647 7.95574 16.588 8.10192C16.8114 8.2481 17.0729 8.32524 17.34 8.325H17.5C17.942 8.325 18.366 8.5006 18.6785 8.81316C18.991 9.12572 19.1667 9.54964 19.1667 9.99167C19.1667 10.4337 18.991 10.8576 18.6785 11.1702C18.366 11.4827 17.942 11.6583 17.5 11.6583H17.4167C17.1496 11.6581 16.888 11.7352 16.6647 11.8814C16.4413 12.0276 16.2656 12.2369 16.16 12.4833L16.1667 12.5Z" stroke="#71717a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '18px',
                      fontWeight: 500,
                      color: '#FFF',
                      letterSpacing: '-0.44px',
                      lineHeight: '28px',
                    }}
                  >
                    Team settings
                  </span>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '12px',
                      fontWeight: 400,
                      color: '#71717a',
                      lineHeight: '16px',
                    }}
                  >
                    Manage your workspace configuration
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsSettingsModalOpen(false)}
                style={{
                  width: '36px',
                  height: '36px',
                  background: 'none',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M15 5L5 15M5 5L15 15" stroke="#71717a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex flex-1">
              {/* Sidebar */}
              <div
                className="flex flex-col gap-1"
                style={{
                  width: '256px',
                  backgroundColor: 'rgba(22, 18, 24, 0.2)',
                  borderRight: '1px solid rgba(255, 255, 255, 0.05)',
                  padding: '16px',
                }}
              >
                <button
                  onClick={() => setSettingsTab('general')}
                  className="flex items-center gap-3"
                  style={{
                    backgroundColor: settingsTab === 'general' ? 'rgba(101, 83, 201, 0.1)' : 'transparent',
                    borderRadius: '10px',
                    padding: '11px 12px',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="9" r="7" stroke={settingsTab === 'general' ? '#FFF' : '#71717a'} strokeWidth="1.5"/>
                    <path d="M9 5V9L11.5 11.5" stroke={settingsTab === 'general' ? '#FFF' : '#71717a'} strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: settingsTab === 'general' ? '#FFF' : '#71717a',
                      letterSpacing: '-0.15px',
                      lineHeight: '20px',
                    }}
                  >
                    General
                  </span>
                </button>
                <button
                  onClick={() => setSettingsTab('access')}
                  className="flex items-center gap-3"
                  style={{
                    backgroundColor: settingsTab === 'access' ? 'rgba(101, 83, 201, 0.1)' : 'transparent',
                    borderRadius: '10px',
                    padding: '11px 12px',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path d="M14.25 8.25H3.75C2.92157 8.25 2.25 8.92157 2.25 9.75V15C2.25 15.8284 2.92157 16.5 3.75 16.5H14.25C15.0784 16.5 15.75 15.8284 15.75 15V9.75C15.75 8.92157 15.0784 8.25 14.25 8.25Z" stroke={settingsTab === 'access' ? '#FFF' : '#71717a'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M5.25 8.25V5.25C5.25 4.25544 5.64509 3.30161 6.34835 2.59835C7.05161 1.89509 8.00544 1.5 9 1.5C9.99456 1.5 10.9484 1.89509 11.6517 2.59835C12.3549 3.30161 12.75 4.25544 12.75 5.25V8.25" stroke={settingsTab === 'access' ? '#FFF' : '#71717a'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: settingsTab === 'access' ? '#FFF' : '#71717a',
                      letterSpacing: '-0.15px',
                      lineHeight: '20px',
                    }}
                  >
                    Access
                  </span>
                </button>
                <button
                  onClick={() => setSettingsTab('notifications')}
                  className="flex items-center gap-3"
                  style={{
                    backgroundColor: settingsTab === 'notifications' ? 'rgba(101, 83, 201, 0.1)' : 'transparent',
                    borderRadius: '10px',
                    padding: '11px 12px',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path d="M13.5 6C13.5 4.80653 13.0259 3.66193 12.182 2.81802C11.3381 1.97411 10.1935 1.5 9 1.5C7.80653 1.5 6.66193 1.97411 5.81802 2.81802C4.97411 3.66193 4.5 4.80653 4.5 6C4.5 11.25 2.25 12.75 2.25 12.75H15.75C15.75 12.75 13.5 11.25 13.5 6Z" stroke={settingsTab === 'notifications' ? '#FFF' : '#71717a'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M10.2975 15.75C10.1657 15.9773 9.9764 16.166 9.74868 16.2971C9.52097 16.4283 9.26278 16.4973 9.00001 16.4973C8.73724 16.4973 8.47905 16.4283 8.25134 16.2971C8.02362 16.166 7.83428 15.9773 7.70251 15.75" stroke={settingsTab === 'notifications' ? '#FFF' : '#71717a'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: settingsTab === 'notifications' ? '#FFF' : '#71717a',
                      letterSpacing: '-0.15px',
                      lineHeight: '20px',
                    }}
                  >
                    Notifications
                  </span>
                </button>
              </div>

              {/* Main Content */}
              <div className="flex-1 p-6 overflow-auto">
                {settingsTab === 'general' && (
                  <div className="flex flex-col gap-4">
                    <div
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        paddingBottom: '8px',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 500,
                          color: '#FFF',
                          letterSpacing: '-0.15px',
                          lineHeight: '20px',
                        }}
                      >
                        Workspace setup
                      </span>
                    </div>

                    {/* Avatar */}
                    <div className="flex items-center gap-4">
                      <div
                        style={{
                          width: '64px',
                          height: '64px',
                          backgroundColor: '#6553c9',
                          borderRadius: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0px 10px 15px 0px rgba(0, 0, 0, 0.1), 0px 4px 6px 0px rgba(0, 0, 0, 0.1)',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '24px',
                            fontWeight: 700,
                            color: '#FFF',
                            letterSpacing: '0.07px',
                            lineHeight: '32px',
                          }}
                        >
                          AC
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <button
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            borderRadius: '10px',
                            padding: '7px 11px',
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '12px',
                              fontWeight: 500,
                              color: '#d4d4d8',
                              lineHeight: '16px',
                            }}
                          >
                            Change
                          </span>
                        </button>
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '10px',
                            fontWeight: 400,
                            color: '#71717a',
                            letterSpacing: '0.12px',
                            lineHeight: '15px',
                          }}
                        >
                          Recommended size: 256×256 pixels
                        </span>
                      </div>
                    </div>

                    {/* Team Name */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: '#71717a',
                          lineHeight: '16px',
                        }}
                      >
                        Team name
                      </label>
                      <input
                        type="text"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        style={{
                          backgroundColor: 'rgba(0, 0, 0, 0.32)',
                          borderRadius: '10px',
                          padding: '8px 12px',
                          border: 'none',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 400,
                          color: '#FFF',
                          letterSpacing: '-0.2px',
                          lineHeight: '20px',
                          outline: 'none',
                        }}
                      />
                    </div>

                    {/* Team Link */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: '#71717a',
                          lineHeight: '16px',
                        }}
                      >
                        Team link
                      </label>
                      <div className="flex">
                        <div
                          style={{
                            backgroundColor: 'rgba(0, 0, 0, 0.94)',
                            borderTopLeftRadius: '10px',
                            borderBottomLeftRadius: '10px',
                            padding: '9px 13px',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 400,
                              color: '#71717a',
                              letterSpacing: '-0.15px',
                              lineHeight: '20px',
                            }}
                          >
                            workspase.com/team/
                          </span>
                        </div>
                        <input
                          type="text"
                          value={teamSlug}
                          onChange={(e) => setTeamSlug(e.target.value)}
                          style={{
                            flex: 1,
                            backgroundColor: 'rgba(0, 0, 0, 0.32)',
                            borderTopRightRadius: '10px',
                            borderBottomRightRadius: '10px',
                            padding: '8px 12px',
                            border: 'none',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 400,
                            color: '#FFF',
                            letterSpacing: '-0.15px',
                            lineHeight: '20px',
                            outline: 'none',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {settingsTab === 'access' && (
                  <div className="flex flex-col gap-4">
                    <div
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        paddingBottom: '8px',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 500,
                          color: '#FFF',
                          letterSpacing: '-0.15px',
                          lineHeight: '20px',
                        }}
                      >
                        Access settings
                      </span>
                    </div>
                    <p style={{ color: '#71717a', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
                      Access settings will be available soon.
                    </p>
                  </div>
                )}

                {settingsTab === 'notifications' && (
                  <div className="flex flex-col gap-4">
                    <div
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        paddingBottom: '8px',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 500,
                          color: '#FFF',
                          letterSpacing: '-0.15px',
                          lineHeight: '20px',
                        }}
                      >
                        Notification settings
                      </span>
                    </div>
                    <p style={{ color: '#71717a', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
                      Notification settings will be available soon.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div
              className="flex items-center justify-end gap-3"
              style={{
                backgroundColor: 'rgba(22, 18, 24, 0.5)',
                borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                padding: '17px 24px',
                height: '69px',
              }}
            >
              <button
                onClick={() => setIsSettingsModalOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px 16px',
                }}
              >
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#6f6f7c',
                    letterSpacing: '-0.15px',
                    lineHeight: '20px',
                  }}
                >
                  Close
                </span>
              </button>
              <button
                onClick={() => setIsSettingsModalOpen(false)}
                className="flex items-center gap-2"
                style={{
                  background: 'linear-gradient(-19deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  borderRadius: '10px',
                  padding: '8px 16px',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M13.3333 4L6 11.3333L2.66667 8" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#FFF',
                    letterSpacing: '-0.15px',
                    lineHeight: '20px',
                  }}
                >
                  Save
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно создания обсуждения */}
      <CreateDiscussionModal
        isOpen={isCreateDiscussionModalOpen}
        onClose={() => setIsCreateDiscussionModalOpen(false)}
        onSuccess={handleDiscussionCreated}
        competitionId={competitionId}
      />
    </div>
  )
}
