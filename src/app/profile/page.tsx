'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { usePathname } from 'next/navigation'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, Badge, Button, Input, Toggle, Calendar as CalendarWidget } from '@/shared/ui'
import { ProfileEditForm } from '@/entities/user/ui/profile-edit-form'
import { BlockUserModal } from '@/entities/user/ui/block-user-modal'
import { formatJoinDate, formatRelativeTime, getPluralForm } from '@/shared/lib/utils'
import { emitProfileUpdated } from '@/shared/lib/profile-update-event'
import { getProfileDisplayName } from '@/shared/lib/profile-display-name'
import { AuthenticatedDashboard } from '@/widgets'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

// Review онлайн-статуса (онлайн если активность < 5 минут назад)
function isUserOnline(lastSeenAt?: string): boolean {
  if (!lastSeenAt) return false
  const lastSeen = new Date(lastSeenAt)
  const now = new Date()
  const diffMinutes = (now.getTime() - lastSeen.getTime()) / (1000 * 60)
  return diffMinutes < 5
}

import {
  User,
  Trophy,
  TrendingUp,
  FileText,
  Settings,
  Award,
  Edit,
  Clock,
  Calendar,
  Loader2,
  Save,
  X,
  Users,
  UsersRound,
  UserPlus,
  Search,
  Check,
  UserX,
  Bell,
  Shield,
  Globe,
  Lock,
  Briefcase,
  BarChart3,
  Building2,
  Ban,
  Unlock,
  GraduationCap,
  MessageSquare,
  BookOpen,
  HelpCircle,
  Target,
  Paperclip,
  Send,
  CheckCircle,
  AlertCircle,
  Scale,
  ClipboardList,
  Star,
  Medal,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react'

// Mock данные для статистики (пока no API)
const mockStats = {
  competitionsParticipated: 12,
  competitionsWon: 3,
  totalScore: 2450,
  rank: 15,
  solutionsSubmitted: 28,
}

const mockSolutions = [
  {
    id: '1',
    competitionTitle: 'Real Estate Price Prediction',
    submittedAt: '2024-01-15T10:30:00',
    score: 0.85,
    status: 'accepted',
  },
  {
    id: '2',
    competitionTitle: 'Customer Behavior Analysis',
    submittedAt: '2024-01-14T15:20:00',
    score: 0.92,
    status: 'accepted',
  },
  {
    id: '3',
    competitionTitle: 'Image Classification',
    submittedAt: '2024-01-13T09:15:00',
    score: 0.88,
    status: 'accepted',
  },
]


const mockGroups = [
  {
    id: '1',
    name: 'Data Science Russia',
    membersCount: 1250,
    description: 'Community of data analysis specialists',
  },
  {
    id: '2',
    name: 'ML Hackers',
    membersCount: 890,
    description: 'Group for sharing machine learning experience',
  },
  {
    id: '3',
    name: 'Kaggle Competitions',
    membersCount: 2100,
    description: 'Discussion of Kaggle competitions',
  },
  {
    id: '4',
    name: 'Python for ML',
    membersCount: 3400,
    description: 'Learning Python for machine learning',
  },
]


interface VisibilitySettings {
  bio?: boolean // true = публичный, false = приватный
  badges?: boolean
  friends?: boolean
  groups?: boolean
  competitions?: boolean
  stats?: boolean
  solutions?: boolean
  courses?: boolean
}

interface UserCompetition {
  id: string
  title: string
  status: 'active' | 'completed' | 'upcoming'
  rank?: number
  score?: number
}

interface UserProfile {
  id: string
  name: string
  username?: string
  email: string
  avatar?: string | null
  position?: string | null
  company?: string | null
  city?: string | null
  bio?: string | null
  createdAt: string
  lastSeenAt?: string
  visibilitySettings?: VisibilitySettings
  karma?: number // Points кармы от upvotes/downvotes на форуме
  // Information о блокировке
  isBlocked?: boolean
  blockedAt?: string
  blockedBy?: string
  blockReason?: string
  blockComment?: string
}

export default function ProfilePage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  
  const usernameParam = searchParams?.get('username')
  const userIdParam = searchParams?.get('userId')
  const isViewingOtherProfile = !!(usernameParam || userIdParam)
  const shouldShowDashboard = !!(session && !isViewingOtherProfile)
  
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isEditingBio, setIsEditingBio] = useState(false)
  const [editingBio, setEditingBio] = useState('')
  const [isSavingBio, setIsSavingBio] = useState(false)
  const [friends, setFriends] = useState<Array<{ id: string; name: string; username?: string; avatar?: string | null }>>([])
  const [isLoadingFriends, setIsLoadingFriends] = useState(true)
  const [isAddFriendModalOpen, setIsAddFriendModalOpen] = useState(false)
  const [addFriendInput, setAddFriendInput] = useState('')
  const [isAddingFriend, setIsAddingFriend] = useState(false)
  const [addFriendError, setAddFriendError] = useState<string | null>(null)
  const [searchResults, setSearchResults] = useState<Array<{ id: string; name: string; username?: string; email?: string; avatar?: string | null }>>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [friendRequests, setFriendRequests] = useState<Array<{ id: string; name: string; username?: string; avatar?: string | null }>>([])
  const [isLoadingFriendRequests, setIsLoadingFriendRequests] = useState(true)
  const [visibilitySettings, setVisibilitySettings] = useState<VisibilitySettings>({
    bio: true,
    badges: true,
    friends: true,
    groups: true,
    competitions: true,
    stats: true,
    solutions: false,
    courses: true,
  })
  const [isBlockUserModalOpen, setIsBlockUserModalOpen] = useState(false)
  const [isUnblockUserModalOpen, setIsUnblockUserModalOpen] = useState(false)
  const [unblockComment, setUnblockComment] = useState('')
  const [isUnblocking, setIsUnblocking] = useState(false)
  const [mentorMessageText, setMentorMessageText] = useState('')
  const [mentorMessages, setMentorMessages] = useState<Array<{
    id: string
    text: string
    sender: 'mentor' | 'student'
    timestamp: string
    files?: Array<{
      id: string
      name: string
      size: number
      url: string
    }>
  }>>([])
  const [mentorAttachedFiles, setMentorAttachedFiles] = useState<File[]>([])
  const mentorFileInputRef = useRef<HTMLInputElement>(null)
  const [mentorTab, setMentorTab] = useState<'chat' | 'goals'>('chat')
  const [userCompetitions, setUserCompetitions] = useState<UserCompetition[]>([])
  const [isLoadingCompetitions, setIsLoadingCompetitions] = useState(true)
  const [userCourses, setUserCourses] = useState<Array<{
    id: string
    title: string
    progress: number
    completed: boolean
    startedAt?: string
    completedAt?: string
    lastLessonId?: string | null
  }>>([])
  const [isLoadingCourses, setIsLoadingCourses] = useState(true)
  
  // Лидерборд
  const [leaderboardUsers, setLeaderboardUsers] = useState<Array<{
    id: string
    position: number | null
    name: string
    avatar?: string
    score: number
    title?: string
    isCurrentUser?: boolean
  }>>([])
  const [currentUserPosition, setCurrentUserPosition] = useState<{
    position: number | null
    score: number
    title?: string
  } | null>(null)
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(true)
  const [leaderboardCategoryFilter, setLeaderboardCategoryFilter] = useState<'global' | 'algotrading' | 'uxui' | 'ml' | 'finance'>('global')
  const [leaderboardPeriodFilter, setLeaderboardPeriodFilter] = useState<'month' | 'all'>('all')
  
  // Моковые данные для целей от ментора
  const [mentorGoals, setMentorGoals] = useState<Array<{
    id: string
    title: string
    description?: string
    deadline: string
    status: 'pending' | 'in_progress' | 'completed' | 'overdue'
    createdAt: string
  }>>([
    {
      id: 'goal-1',
      title: 'Learn machine learning fundamentals',
      description: 'Complete an ML fundamentals course and finish practical assignments',
      deadline: '2024-02-15T23:59:59',
      status: 'in_progress',
      createdAt: '2024-01-20T10:00:00',
    },
    {
      id: 'goal-2',
      title: 'Improve hackathon results',
      description: 'Achieve accuracy above 0.90 in the "Real Estate Price Prediction" competition',
      deadline: '2024-01-25T23:59:59',
      status: 'pending',
      createdAt: '2024-01-18T14:00:00',
    },
    {
      id: 'goal-3',
      title: 'Learn about neural networks',
      description: 'Study the theory and implement a simple neural network',
      deadline: '2024-01-30T23:59:59',
      status: 'completed',
      createdAt: '2024-01-10T09:00:00',
    },
  ])

  // Загрузка профиля
  useEffect(() => {
    if (status === 'loading') return
    
    const loadProfile = async () => {
      try {
        setProfileError(null)
        // Проверяем, запрашивается ли профиль другого пользователя
        const searchParams = new URLSearchParams(window.location.search)
        const username = searchParams.get('username')
        const userId = searchParams.get('userId')
        
        // Если запрашивается чужой профиль по username - разрешаем без авторизации
        // Если запрашивается свой профиль или no username - требуется авторизация
        if (!username && status === 'unauthenticated') {
          router.push('/auth')
          return
        }
        
        let url = '/api/profile'
        if (username) {
          url += `?username=${encodeURIComponent(username)}`
        } else if (userId) {
          url += `?userId=${encodeURIComponent(userId)}`
        }
        
        const response = await fetch(url)
        if (response.ok) {
          const data = await response.json()
          setProfile(data)
          setProfileError(null)
          
          // Загружаем настройки видимости
          // Для своего профиля используем свои настройки, для чужого - его настройки
          const currentUserId = (session?.user as any)?.id || session?.user?.email
          const isOwn = data.id === currentUserId
          
          if (data.visibilitySettings) {
            setVisibilitySettings(data.visibilitySettings)
          } else if (isOwn) {
            // Если это наш профиль и настройки не заданы, используем значения по умолчанию
            setVisibilitySettings({
              bio: true,
            badges: true,
            friends: true,
            groups: true,
            competitions: true,
            stats: true,
            solutions: false,
            courses: true,
          })
          }
          
          // Если это не наш профиль, отключаем редактирование
          if (!isOwn) {
            setIsEditing(false)
            setIsEditingBio(false)
          }
        } else if (response.status === 404) {
          // User not found
          setProfileError('User not found')
          setProfile(null)
        } else if (response.status === 401 && !username) {
          // Если не авторизован и не запрашивается публичный профиль - редирект
          router.push('/auth')
          return
        } else {
          setProfileError('Error loading profile')
          setProfile(null)
        }
      } catch (error) {
        console.error('Error loading profile:', error)
        setProfileError('Error loading profile')
        setProfile(null)
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [status, router, session])

  // Загрузка соревнований пользователя
  useEffect(() => {
    if (status === 'loading' || status === 'unauthenticated') return
    
    const loadCompetitions = async () => {
      try {
        setIsLoadingCompetitions(true)
        const response = await fetch('/api/profile/competitions')
        if (response.ok) {
          const competitions = await response.json()
          const userComps: UserCompetition[] = competitions.map((comp: any) => ({
            id: comp.id,
            title: comp.title,
            status: comp.status === 'in_progress' ? 'active' : comp.status === 'completed' ? 'completed' : 'active',
            rank: comp.rank,
            score: comp.score,
          }))
          setUserCompetitions(userComps)
        }
      } catch (error) {
        console.error('Error loading competitions:', error)
      } finally {
        setIsLoadingCompetitions(false)
      }
    }

    loadCompetitions()
  }, [status])

  // Загрузка courses пользователя
  useEffect(() => {
    if (status === 'loading' || status === 'unauthenticated') return
    
    const loadCourses = async () => {
      try {
        setIsLoadingCourses(true)
        const response = await fetch('/api/profile/courses')
        if (response.ok) {
          const courses = await response.json()
          const userCoursesData = courses.map((course: any) => ({
            id: course.id,
            title: course.title,
            progress: course.progress || 0,
            completed: course.progress >= 100,
            startedAt: course.enrolledAt,
            completedAt: course.progress >= 100 ? course.lastAccessedAt : undefined,
          }))
          setUserCourses(userCoursesData)
        }
      } catch (error) {
        console.error('Error loading courses:', error)
      } finally {
        setIsLoadingCourses(false)
      }
    }

    loadCourses()
  }, [status])

  // Загрузка друзей
  useEffect(() => {
    if (!profile) return

    const loadFriends = async () => {
      try {
        // Для других пользователей нужно использовать другой endpoint или pass userId
        // Пока используем текущий endpoint, который возвращает друзей текущего пользователя
        // В будущем можно добавить параметр userId in the API
        const currentUserId = (session?.user as any)?.id || session?.user?.email
        if (profile.id === currentUserId) {
          const response = await fetch('/api/profile/friends')
          if (response.ok) {
            const data = await response.json()
            setFriends(data.friends || [])
          }
        } else {
          // Для других пользователей пока пустой список
          // Можно добавить отдельный endpoint для получения друзей другого пользователя
          setFriends([])
        }
      } catch (error) {
        console.error('Error loading friends:', error)
      } finally {
        setIsLoadingFriends(false)
      }
    }

    loadFriends()
  }, [profile, session])

  // Загрузка leaderboard
  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        setIsLoadingLeaderboard(true)
        const periodParam = leaderboardPeriodFilter === 'all' ? 'all_time' : 'month'
        const response = await fetch(`/api/profile/leaderboard?category=${leaderboardCategoryFilter}&period=${periodParam}`)
        if (response.ok) {
          const data = await response.json()
          const entries = (data.entries || []).slice(0, 4).map((entry: any) => ({
            ...entry,
            username: entry.id,
          }))
          setLeaderboardUsers(entries)
          if (data.currentUser) {
            setCurrentUserPosition({
              position: data.currentUser.position > 0 ? data.currentUser.position : '—',
              score: data.currentUser.score,
              title: data.currentUser.title,
            })
          } else {
            setCurrentUserPosition(null)
          }
        }
      } catch (error) {
        console.error('Error loading leaderboard:', error)
      } finally {
        setIsLoadingLeaderboard(false)
      }
    }
    loadLeaderboard()
  }, [leaderboardCategoryFilter, leaderboardPeriodFilter])

  // Загрузка invites на дружбу
  useEffect(() => {
    if (!profile) return

    const loadFriendRequests = async () => {
      try {
        const response = await fetch('/api/profile/friend-requests')
        if (response.ok) {
          const data = await response.json()
          setFriendRequests(data.requests || [])
        }
      } catch (error) {
        console.error('Error loading friend requests:', error)
      } finally {
        setIsLoadingFriendRequests(false)
      }
    }

    loadFriendRequests()
  }, [profile])

  const handleSaveBio = async () => {
    setIsSavingBio(true)
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bio: editingBio.trim() || null }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error saving')
      }

      const updatedProfile = await response.json()
      setProfile(updatedProfile)
      setIsEditingBio(false)
      
      // Обновляем сессию
      await update()
    } catch (error: any) {
      console.error('Error saving bio:', error)
      alert(error.message || 'Error saving bio')
    } finally {
      setIsSavingBio(false)
    }
  }

  const handleStartEditingBio = () => {
    setEditingBio(profile?.bio || '')
    setIsEditingBio(true)
  }

  const handleCancelEditingBio = () => {
    setEditingBio('')
    setIsEditingBio(false)
  }

  // Search users для автодополнения
  useEffect(() => {
    if (!isAddFriendModalOpen) {
      setSearchResults([])
      setShowSuggestions(false)
      return
    }

    const searchUsers = async () => {
      const query = addFriendInput.trim()
      
      if (query.length < 2) {
        setSearchResults([])
        setShowSuggestions(false)
        return
      }

      setIsSearching(true)
      try {
        const response = await fetch(`/api/profile/search-users?q=${encodeURIComponent(query)}`)
        if (response.ok) {
          const data = await response.json()
          setSearchResults(data.users || [])
          setShowSuggestions(true)
        }
      } catch (error) {
        console.error('Error searching users:', error)
        setSearchResults([])
      } finally {
        setIsSearching(false)
      }
    }

    // Debounce поиска
    const timeoutId = setTimeout(searchUsers, 300)
    return () => clearTimeout(timeoutId)
  }, [addFriendInput, isAddFriendModalOpen])

  const handleAddFriend = async (usernameOrEmail?: string) => {
    const searchValue = usernameOrEmail || addFriendInput.trim()
    
    if (!searchValue) {
      setAddFriendError('Enter a username or email')
      return
    }

    setIsAddingFriend(true)
    setAddFriendError(null)
    setShowSuggestions(false)

    try {
      // Убираем @ of начала, если он есть
      let finalValue = searchValue.trim()
      if (finalValue.startsWith('@')) {
        finalValue = finalValue.slice(1)
      }

      const response = await fetch('/api/profile/friends', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ usernameOrEmail: finalValue }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error sending friend request')
      }

      // Если запрос был автоматически принят (mutual запрос)
      if (data.message?.includes('accepted automatically')) {
        // Обновляем список друзей
        const friendsResponse = await fetch('/api/profile/friends')
        if (friendsResponse.ok) {
          const friendsData = await friendsResponse.json()
          setFriends(friendsData.friends || [])
        }
        alert('Friend request accepted automatically! You are now friends.')
      } else {
        // Запрос отправлен, показываем сообщение
        alert('Friend request sent! The user will receive a notification.')
      }

      // Закрываем модальное окно и очищаем поле
      setIsAddFriendModalOpen(false)
      setAddFriendInput('')
      setAddFriendError(null)
      setSearchResults([])
    } catch (error: any) {
      setAddFriendError(error.message || 'Error adding friend')
    } finally {
      setIsAddingFriend(false)
    }
  }

  const handleSelectUser = (user: { username?: string; email?: string }) => {
    const value = user.username || user.email || ''
    setAddFriendInput(value)
    setShowSuggestions(false)
    handleAddFriend(value)
  }

  const handleFriendClick = (friend: { username?: string; id: string }) => {
    if (friend.username) {
      router.push(`/id/${friend.username}`)
    } else {
      router.push(`/profile?userId=${friend.id}`)
    }
  }

  const handleAcceptFriendRequest = async (fromUserId: string) => {
    try {
      const response = await fetch('/api/profile/friend-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fromUserId, action: 'accept' }),
      })

      if (response.ok) {
        // Обновляем списки
        const friendsResponse = await fetch('/api/profile/friends')
        if (friendsResponse.ok) {
          const friendsData = await friendsResponse.json()
          setFriends(friendsData.friends || [])
        }

        const requestsResponse = await fetch('/api/profile/friend-requests')
        if (requestsResponse.ok) {
          const requestsData = await requestsResponse.json()
          setFriendRequests(requestsData.requests || [])
        }
      }
    } catch (error) {
      console.error('Error accepting friend request:', error)
    }
  }

  const handleRejectFriendRequest = async (fromUserId: string) => {
    try {
      const response = await fetch('/api/profile/friend-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fromUserId, action: 'reject' }),
      })

      if (response.ok) {
        // Обновляем список invites
        const requestsResponse = await fetch('/api/profile/friend-requests')
        if (requestsResponse.ok) {
          const requestsData = await requestsResponse.json()
          setFriendRequests(requestsData.requests || [])
        }
      }
    } catch (error) {
      console.error('Error rejecting friend request:', error)
    }
  }

  const handleToggleVisibility = async (section: keyof VisibilitySettings) => {
    if (!isOwnProfile) return
    
    const newSettings = {
      ...visibilitySettings,
      [section]: !visibilitySettings[section],
    }
    
    setVisibilitySettings(newSettings)
    
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ visibilitySettings: newSettings }),
      })
      
      if (!response.ok) {
        // Откатываем изменения при ошибке
        setVisibilitySettings(visibilitySettings)
        const error = await response.json()
        throw new Error(error.error || 'Error saving visibility settings')
      }
      
      const updatedProfile = await response.json()
      setProfile(updatedProfile)
    } catch (error: any) {
      console.error('Error updating visibility:', error)
      alert(error.message || 'Error saving visibility settings')
    }
  }

  // Review видимости раздела для текущего пользователя
  const isSectionVisible = (section: keyof VisibilitySettings): boolean => {
    if (isOwnProfile) {
      // For own profile show all sections
      return true
    }
    // Для других пользователей показываем только публичные разделы
    return visibilitySettings[section] === true
  }

  const handleSaveProfile = async (data: { name: string; username?: string; avatar?: string | null; position?: string | null; company?: string | null; city?: string | null }) => {
    try {
      // Если изменился аватар, он уже загружен через отдельный endpoint
      // Обновляем только имя и username
      const { avatar, ...profileData } = data
      
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error saving')
      }

      const updatedProfile = await response.json()
      
      // Если аватар был изменен, обновляем его in the profile
      if (avatar !== undefined) {
        updatedProfile.avatar = avatar
      }
      
      setProfile(updatedProfile)
      setIsEditing(false)
      emitProfileUpdated({
        name: updatedProfile.name,
        username: updatedProfile.username,
        ...(avatar !== undefined ? { avatar } : {}),
      })
      
      // Обновляем сессию, so changes отобразились in the header
      await update()
    } catch (error: any) {
      throw error
    }
  }

  if (!isViewingOtherProfile && session) {
    return <AuthenticatedDashboard />
  }

  if (isViewingOtherProfile) {
    if (usernameParam) {
      return <AuthenticatedDashboard targetUsername={usernameParam} />
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" style={{ backgroundColor: '#0D0512' }}>
        <Loader2 className="w-8 h-8 animate-spin text-gradient" />
      </div>
    )
  }

  if (profileError) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0D0512' }}>
        <div className="text-center">
          <UserX className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
          <h2 className="text-xl font-semibold mb-2" style={{ color: '#FFF' }}>{profileError}</h2>
          <p className="mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
            The user may have changed their name or deleted their account
          </p>
          <Button onClick={() => router.back()} variant="ghost" style={{ color: '#FFF' }}>
            Go back
          </Button>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" style={{ backgroundColor: '#0D0512' }}>
        <Loader2 className="w-8 h-8 animate-spin text-gradient" />
      </div>
    )
  }

  const currentUserId = (session?.user as any)?.id || session?.user?.email
  const isOwnProfile = profile.id === currentUserId
  const userRole = (session?.user as any)?.role
  const isPartner = userRole === 'partner' || currentUserId === 'partner-1' || session?.user?.email === 'partner@example.com'
  const isAdmin = userRole === 'admin' || currentUserId === 'admin-1'
  const isMentor = userRole === 'mentor' || currentUserId === 'mentor-1' || session?.user?.email === 'mentor@example.com'
  const isJudge = userRole === 'judge' || currentUserId === 'judge-1' || session?.user?.email === 'judge@hackplatform.com'
  const displayName = getProfileDisplayName(profile)
  const displaySubtitle =
    profile.username?.trim() && profile.name?.trim() ? `@${profile.username}` : null

  const handleBlockUser = async (reason: string, comment: string) => {
    try {
      const response = await fetch(`/api/admin/users/${profile.id}/block`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason, comment }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error blocking user')
      }

      const data = await response.json()
      alert('User blocked successfully')
      // Можно обновить профиль или перенаправить
      router.refresh()
    } catch (error: any) {
      throw error
    }
  }

  const handleUnblockUser = async (comment?: string) => {
    setIsUnblocking(true)
    try {
      const response = await fetch(`/api/admin/users/${profile.id}/unblock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ comment: comment || '' }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error unblocking user')
      }

      const data = await response.json()
      alert('User unblocked successfully')
      setUnblockComment('')
      setIsUnblockUserModalOpen(false)
      router.refresh()
    } catch (error: any) {
      throw error
    } finally {
      setIsUnblocking(false)
    }
  }

  const handleSendMentorMessage = async () => {
    if (!mentorMessageText.trim() && mentorAttachedFiles.length === 0) return

    const messageId = `msg-${Date.now()}`
    const files = mentorAttachedFiles.map((file, index) => ({
      id: `file-${Date.now()}-${index}`,
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file), // В реальном приложении файл должен быть загружен на сервер
    }))

    const newMessage = {
      id: messageId,
      text: mentorMessageText || '(files)',
      sender: 'student' as const,
      timestamp: new Date().toISOString(),
      files: files.length > 0 ? files : undefined,
    }

    setMentorMessages(prev => [...prev, newMessage])
    setMentorMessageText('')
    setMentorAttachedFiles([])
    if (mentorFileInputRef.current) {
      mentorFileInputRef.current.value = ''
    }

    // Здесь можно добавить отправку на сервер
    // await fetch('/api/mentor/messages', { ... })
  }

  // Если авторизован и смотрит свой профиль - показываем AuthenticatedDashboard
  if (shouldShowDashboard) {
    return <AuthenticatedDashboard />
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <section 
        className="py-20 pt-24 md:pt-28"
        style={{
          backgroundColor: '#0D0512',
        }}
      >
        <div 
          className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-[155px]"
        >
        {/* Кнопка "Go back" */}
        <div className="mb-6">
          <button
            onClick={() => {
              // Если пришли с соревнований, возвращаемся there, иначе просто назад
              const referrer = document.referrer
              if (referrer.includes('/competitions')) {
                router.push('/competitions')
              } else {
                router.back()
              }
            }}
            className="flex items-center gap-3 px-5 py-2.5 rounded-xl transition-all"
            style={{ 
              color: '#FFF', 
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
            }}
          >
            <ArrowLeft className="w-4 h-4" style={{ color: '#FFF' }} />
            <span className="text-sm font-medium">Go back</span>
          </button>
        </div>

        {/* Плашка с кнопками быстрого доступа (только для своего профиля) */}
        {isOwnProfile && !isEditing && (
          <div className="mb-6 flex justify-end">
            <div className="flex flex-wrap items-center justify-end gap-3">
              <Button
                variant="ghost"
                onClick={() => router.push('/settings')}
                className="flex items-center gap-2"
                style={{ color: '#FFF', backgroundColor: 'transparent' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                }}
              >
                <Settings className="w-4 h-4" style={{ color: '#FFF' }} />
                Settings
              </Button>
              {isPartner ? (
                <Button
                  variant="ghost"
                  onClick={() => router.push('/partner/dashboard')}
                  className="flex items-center gap-2"
                  style={{ color: '#FFF', backgroundColor: 'transparent' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <Building2 className="w-4 h-4" style={{ color: '#FFF' }} />
                  Partner dashboard
                </Button>
              ) : isAdmin ? (
                <Button
                  variant="ghost"
                  onClick={() => router.push('/admin/bug-bounty')}
                  className="flex items-center gap-2"
                  style={{ color: '#FFF', backgroundColor: 'transparent' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <Shield className="w-4 h-4" style={{ color: '#FFF' }} />
                  Admin dashboard
                </Button>
              ) : isMentor ? (
                <Button
                  variant="ghost"
                  onClick={() => router.push('/mentor/dashboard')}
                  className="flex items-center gap-2"
                  style={{ color: '#FFF', backgroundColor: 'transparent' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <GraduationCap className="w-4 h-4" style={{ color: '#FFF' }} />
                  Mentor dashboard
                </Button>
              ) : isJudge ? (
                <Button
                  variant="ghost"
                  onClick={() => router.push('/judge/dashboard')}
                  className="flex items-center gap-2"
                  style={{ color: '#FFF', backgroundColor: 'transparent' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <Scale className="w-4 h-4" style={{ color: '#FFF' }} />
                  Judge dashboard
                </Button>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => router.push('/works')}
                    className="flex items-center gap-2"
                    style={{ color: '#FFF', backgroundColor: 'transparent' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <Briefcase className="w-4 h-4" style={{ color: '#FFF' }} />
                    Your submissions
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => router.push('/progress')}
                    className="flex items-center gap-2"
                    style={{ color: '#FFF', backgroundColor: 'transparent' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    <BarChart3 className="w-4 h-4" style={{ color: '#FFF' }} />
                    Progress
                  </Button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Profile - горизонтальная плашка на full ширину */}
        <div 
          className="mb-8 relative rounded-xl p-6"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          {!isEditing ? (
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 p-6">
              {/* Кнопки действий in the top-right верхнем углу */}
              <div className="absolute top-4 right-4 flex items-center gap-2">
                {/* Кнопка редактирования (только для своего профиля) */}
                {isOwnProfile && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    style={{ color: '#FFF' }}
                  >
                    <Edit className="w-4 h-4" style={{ color: '#FFF' }} />
                  </Button>
                )}
                {/* Кнопка блокировки/разблокировки (только для админа и чужих профилей) */}
                {isAdmin && !isOwnProfile && (
                  <>
                    {profile.isBlocked ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsUnblockUserModalOpen(true)}
                        className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                        title="Unblock user"
                      >
                        <Unlock className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsBlockUserModalOpen(true)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Block user"
                      >
                        <Ban className="w-4 h-4" />
                      </Button>
                    )}
                  </>
                )}
              </div>

              {/* Аватар */}
              <div className="flex-shrink-0">
                <div className="w-32 h-32 bg-primary rounded-full flex items-center justify-center overflow-hidden">
                  {profile.avatar ? (
                    <img
                      src={profile.avatar}
                      alt={profile.name}
                      className="w-32 h-32 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-16 h-16 text-white" />
                  )}
                </div>
              </div>

              {/* Information о профиле */}
              <div className="flex-1 text-center md:text-left">
                <h2 
                  className={`${interTight.className} text-3xl font-normal mb-2`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  {displayName}
                </h2>
                {displaySubtitle && (
                  <p 
                    className="font-medium text-lg mb-2 text-gradient"
                  >
                    @{profile.username}
                  </p>
                )}
                {(profile.position || profile.company) && (
                  <div 
                    className="mb-3 text-base"
                    style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                  >
                    {profile.position && <span className="font-medium">{profile.position}</span>}
                    {profile.position && profile.company && <span className="mx-2">at</span>}
                    {profile.company && <span>{profile.company}</span>}
                  </div>
                )}
                {profile.city && (
                  <div 
                    className="mb-3 text-sm"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    📍 {profile.city}
                  </div>
                )}
                <div 
                  className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm mb-3"
                  style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                    <span>{formatJoinDate(profile.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {isUserOnline(profile.lastSeenAt) ? (
                      <>
                        <span 
                          className="w-2 h-2 rounded-full" 
                          style={{ backgroundColor: '#10b981' }}
                        />
                        <span style={{ color: '#10b981' }}>Online</span>
                      </>
                    ) : profile.lastSeenAt ? (
                      <>
                        <Clock className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                        <span>Last seen: {formatRelativeTime(profile.lastSeenAt)}</span>
                      </>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ) : (
                <div className="p-6">
                  <ProfileEditForm
                    initialName={profile.name}
                    initialUsername={profile.username}
                    initialAvatar={profile.avatar}
                    initialPosition={profile.position}
                    initialCompany={profile.company}
                    initialCity={profile.city}
                    onSave={handleSaveProfile}
                    onCancel={() => setIsEditing(false)}
                    onAvatarChange={async (avatarUrl) => {
                      // Обновляем профиль immediately после загрузки/удаления аватара
                      const updatedProfile = { ...profile, avatar: avatarUrl }
                      setProfile(updatedProfile)
                      // Обновляем сессию
                      await update()
                      // Перезагружаем профиль с сервера для синхронизации
                      const response = await fetch('/api/profile')
                      if (response.ok) {
                        const data = await response.json()
                        setProfile(data)
                      }
                    }}
                  />
                </div>
          )}
        </div>

        {/* Раздел Био */}
        {!isEditing && isSectionVisible('bio') && (
          <div 
            className="mb-8 relative rounded-xl p-6"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            {!isEditingBio ? (
              <>
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  {isOwnProfile && (
                    <>
                      <button
                        onClick={() => handleToggleVisibility('bio')}
                        className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                        title={visibilitySettings.bio ? 'Make private' : 'Make public'}
                      >
                        {visibilitySettings.bio ? (
                          <Globe className="w-4 h-4" style={{ color: '#FFF' }} />
                        ) : (
                          <Lock className="w-4 h-4" style={{ color: '#FFF' }} />
                        )}
                      </button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleStartEditingBio}
                        style={{ color: '#FFF' }}
                      >
                        <Edit className="w-4 h-4" style={{ color: '#FFF' }} />
                      </Button>
                    </>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <h3 
                      className={`${interTight.className} text-xl font-normal`}
                      style={{
                        color: '#FFF',
                        fontFamily: 'Inter Tight, sans-serif',
                      }}
                    >
                      About me
                    </h3>
                    {isOwnProfile && (
                      <div 
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        <span className="text-gradient font-medium">
                          {visibilitySettings.bio ? 'Public' : 'Private'}
                        </span>
                      </div>
                    )}
                  </div>
                  {profile.bio ? (
                    <p 
                      className="whitespace-pre-wrap leading-relaxed"
                      style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                    >
                      {profile.bio}
                    </p>
                  ) : (
                    <p 
                      className="italic"
                      style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                    >
                      This user has not written anything about themselves yet... As they say, silence is golden?
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="p-6">
                <h3 
                  className={`${interTight.className} text-xl font-normal mb-4`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  About me
                </h3>
                <textarea
                  value={editingBio}
                  onChange={(e) => setEditingBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  rows={5}
                  disabled={isSavingBio}
                  className="w-full px-4 py-3 rounded-lg border resize-none mb-4 transition-all"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }}
                />
                <p className="text-xs mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                  Share information about yourself, your interests, and experience
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSaveBio}
                    disabled={isSavingBio}
                    className="flex-1 px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      border: 'none',
                    }}
                    onMouseEnter={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.opacity = '0.9'
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    {isSavingBio ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEditingBio}
                    disabled={isSavingBio}
                    className="px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#FFF',
                    }}
                    onMouseEnter={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    }}
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mentor dashboard (только для ментора и только для своего профиля) */}
        {!isEditing && isMentor && isOwnProfile && (
          <div className="mb-8 space-y-6">
            {/* Заголовок панели ментора */}
            <div className="flex items-center gap-3">
              <img src="/new-icons/mentor-cap-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
              <div>
                <h2 
                  className={`${interTight.className} text-2xl font-normal`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  Mentor dashboard
                </h2>
                <p 
                  className="text-sm"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Manage mentorship and help participants
                </p>
              </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                      Total students
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#FFF' }}
                    >
                      24
                    </p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <Users className="w-6 h-6 text-purple-600" />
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
                      Active sessions
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#801FDB' }}
                    >
                      8
                    </p>
                  </div>
                  <div className="p-3 rounded-full" style={{ backgroundColor: 'rgba(128, 31, 219, 0.1)' }}>
                    <MessageSquare className="w-6 h-6" style={{ color: '#801FDB' }} />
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
                      Sessions completed
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#FFF' }}
                    >
                      156
                    </p>
                  </div>
                  <div 
                    className="p-3 rounded-full"
                    style={{ backgroundColor: 'rgba(128, 31, 219, 0.1)' }}
                  >
                    <BookOpen className="w-6 h-6 text-gradient" />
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
                      Average rating
                    </p>
                    <p className="text-3xl font-bold text-yellow-600">4.8</p>
                  </div>
                  <div className="p-3 bg-yellow-100 rounded-full">
                    <Award className="w-6 h-6 text-yellow-600" />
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
                      Help provided
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#FFF' }}
                    >
                      342
                    </p>
                  </div>
                  <div className="p-3 bg-indigo-100 rounded-full">
                    <HelpCircle className="w-6 h-6 text-indigo-600" />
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
                      Progress
                    </p>
                    <p className="text-3xl font-bold text-purple-600">95%</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Основные функции */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div 
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <img src="/new-icons/students-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
                  <h3 
                    className={`${interTight.className} text-xl font-normal`}
                    style={{
                      color: '#FFF',
                      fontFamily: 'Inter Tight, sans-serif',
                    }}
                  >
                    My students
                  </h3>
                </div>
                <p 
                  className="mb-4"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  View student list, track their progress, and help with learning.
                </p>
                <Link href="/mentor/students" className="w-full">
                  <button
                    className="w-full px-6 py-3 rounded-lg font-medium transition-all"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      border: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    Manage students
                  </button>
                </Link>
              </div>

              <div 
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <img src="/new-icons/sessions-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
                  <h3 
                    className={`${interTight.className} text-xl font-normal`}
                    style={{
                      color: '#FFF',
                      fontFamily: 'Inter Tight, sans-serif',
                    }}
                  >
                    Mentorship sessions
                  </h3>
                </div>
                <p 
                  className="mb-4"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Planning and conducting mentorship sessions with platform participants.
                </p>
                <Link href="/mentor/sessions" className="w-full">
                  <button
                    className="w-full px-6 py-3 rounded-lg font-medium transition-all"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      border: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    Manage sessions
                  </button>
                </Link>
              </div>

              <div 
                className="p-6 rounded-xl flex flex-col h-full"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <img src="/new-icons/materials-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
                  <h3 
                    className={`${interTight.className} text-xl font-normal`}
                    style={{
                      color: '#FFF',
                      fontFamily: 'Inter Tight, sans-serif',
                    }}
                  >
                    Learning materials
                  </h3>
                </div>
                <p 
                  className="mb-4"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Creating and managing learning materials, guides, and resources for students.
                </p>
                <Link href="/mentor/materials" className="w-full mt-auto">
                  <button
                    className="w-full px-6 py-3 rounded-lg font-medium transition-all"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      border: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    Manage materials
                  </button>
                </Link>
              </div>

              <div 
                className="p-6 rounded-xl flex flex-col h-full"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <img src="/new-icons/goals-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
                  <h3 
                    className={`${interTight.className} text-xl font-normal`}
                    style={{
                      color: '#FFF',
                      fontFamily: 'Inter Tight, sans-serif',
                    }}
                  >
                    Goals and tasks
                  </h3>
                </div>
                <p 
                  className="mb-4"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Setting goals for students and tracking their completion.
                </p>
                <Link href="/mentor/goals" className="w-full mt-auto">
                  <button
                    className="w-full px-6 py-3 rounded-lg font-medium transition-all"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      border: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    Manage goals
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Judge dashboard (только для судьи и только для своего профиля) */}
        {!isEditing && isJudge && isOwnProfile && (
          <div className="mb-8 space-y-6">
            {/* Заголовок панели судьи */}
            <div className="flex items-center gap-3">
              <img src="/new-icons/judge-icon.png" alt="" className="w-20 h-20 object-contain" style={{ mixBlendMode: 'lighten' }} />
              <div>
                <h2 
                  className={`${interTight.className} text-2xl font-normal`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  Judge dashboard
                </h2>
                <p 
                  className="text-sm"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Evaluating competition submissions
                </p>
              </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                      Assigned submissions
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#FFF' }}
                    >
                      45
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
                      Graded
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#801FDB' }}
                    >
                      32
                    </p>
                  </div>
                  <div 
                    className="p-3 rounded-full"
                    style={{ backgroundColor: 'rgba(128, 31, 219, 0.1)' }}
                  >
                    <CheckCircle className="w-6 h-6" style={{ color: '#801FDB' }} />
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
                      Awaiting grading
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#F97316' }}
                    >
                      13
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
                      Average rating
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#A78BFA' }}
                    >
                      7.8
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
                      Total competitions
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#FFF' }}
                    >
                      5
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
                      Active competitions
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#A855F7' }}
                    >
                      2
                    </p>
                  </div>
                  <div 
                    className="p-3 rounded-full"
                    style={{ backgroundColor: 'rgba(168, 85, 247, 0.1)' }}
                  >
                    <Award className="w-6 h-6" style={{ color: '#A855F7' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Работы ожидающие оценки */}
            <div 
              className="p-6 rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <img src="/new-icons/pending-icon.png" alt="" className="w-14 h-14 object-contain" style={{ mixBlendMode: 'lighten' }} />
                <h3 
                  className={`${interTight.className} text-xl font-normal`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  Awaiting grading
                </h3>
                <span 
                  className="px-2 py-1 rounded-full text-sm font-medium"
                  style={{
                    backgroundColor: 'rgba(249, 115, 22, 0.1)',
                    color: '#F97316',
                    border: '1px solid rgba(249, 115, 22, 0.2)',
                  }}
                >
                  13
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { id: 'work-1', competitionId: 'comp-1', competition: 'Algorithmic Trading 2024', date: 'Jan 15, 2024' },
                  { id: 'work-2', competitionId: 'comp-1', competition: 'Algorithmic Trading 2024', date: 'Jan 15, 2024' },
                  { id: 'work-3', competitionId: 'comp-1', competition: 'Algorithmic Trading 2024', date: 'Jan 15, 2024' },
                  { id: 'work-6', competitionId: 'comp-3', competition: 'Data Science Hackathon', date: 'Jan 9, 2024' },
                  { id: 'work-7', competitionId: 'comp-3', competition: 'Data Science Hackathon', date: 'Jan 9, 2024' },
                ].map((work) => (
                  <div 
                    key={work.id} 
                    className="flex items-center justify-between p-4 rounded-lg"
                    style={{
                      backgroundColor: 'rgba(249, 115, 22, 0.05)',
                      border: '1px solid rgba(249, 115, 22, 0.2)',
                    }}
                  >
                    <div>
                      <p 
                        className="text-sm font-medium mb-1"
                        style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                      >
                        {work.competition}
                      </p>
                      <p 
                        className="text-xs"
                        style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                      >
                        Submitted: {work.date}
                      </p>
                    </div>
                    <Link href={`/judge/dashboard?competitionId=${work.competitionId}&workId=${work.id}`}>
                      <Button 
                        variant="primary" 
                        className="flex items-center gap-2"
                        style={{
                          background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                          color: '#FFF',
                          border: 'none',
                        }}
                      >
                        <Scale className="w-4 h-4" />
                        Grade
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center">
                <Link href="/judge/dashboard">
                  <Button 
                    variant="secondary" 
                    className="flex items-center gap-2 mx-auto"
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
                    All submissions
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Badges */}
        {!isEditing && !isPartner && !isMentor && !isJudge && isSectionVisible('badges') && (
          <div 
            className="mb-8 relative rounded-xl p-6"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            {isOwnProfile && (
              <div className="absolute top-4 right-4">
                <button
                  onClick={() => handleToggleVisibility('badges')}
                  className="p-1.5 rounded transition-colors"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                  }}
                  title={visibilitySettings.badges ? 'Make private' : 'Make public'}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                    e.currentTarget.style.color = '#FFF'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent'
                    e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                  }}
                >
                  {visibilitySettings.badges ? (
                    <Globe className="w-4 h-4" style={{ color: 'inherit' }} />
                  ) : (
                    <Lock className="w-4 h-4" style={{ color: 'inherit' }} />
                  )}
                </button>
              </div>
            )}
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 
                  className={`${interTight.className} text-xl font-normal`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  Badges
                </h3>
                {isOwnProfile && (
                  <div 
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <span className="text-gradient font-medium">
                      {visibilitySettings.badges ? 'Public' : 'Private'}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-4">
                {/* First win */}
                <div className="relative group">
                  <div 
                    className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      border: '2px solid rgba(255, 255, 255, 0.2)',
                    }}
                  >
                    <Award className="w-8 h-8" style={{ color: '#FFF' }} />
                  </div>
                  <div 
                    className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 shadow-lg"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    <div 
                      className="font-semibold mb-1"
                      style={{
                        color: '#FFF',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      First win
                    </div>
                    <div 
                      className="text-xs"
                      style={{
                        color: 'rgba(255, 255, 255, 0.72)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      Earned for your first competition win
                    </div>
                    <div 
                      className="text-xs mt-1"
                      style={{
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      Jan 15, 2024
                    </div>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                      <div 
                        className="border-4 border-transparent"
                        style={{ borderTopColor: 'rgba(255, 255, 255, 0.05)' }}
                      ></div>
                    </div>
                  </div>
                </div>
                {/* 10 competitions */}
                <div className="relative group">
                  <div 
                    className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      border: '2px solid rgba(255, 255, 255, 0.2)',
                    }}
                  >
                    <Trophy className="w-8 h-8" style={{ color: '#FFF' }} />
                  </div>
                  <div 
                    className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 shadow-lg"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    <div 
                      className="font-semibold mb-1"
                      style={{
                        color: '#FFF',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      10 competitions
                    </div>
                    <div 
                      className="text-xs"
                      style={{
                        color: 'rgba(255, 255, 255, 0.72)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      Earned for participating in 10 competitions
                    </div>
                    <div 
                      className="text-xs mt-1"
                      style={{
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      Jan 10, 2024
                    </div>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                      <div 
                        className="border-4 border-transparent"
                        style={{ borderTopColor: 'rgba(255, 255, 255, 0.05)' }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Chat с ментором и цели (только для students, не mentors и не судей) */}
        {!isEditing && !isPartner && !isMentor && !isJudge && isOwnProfile && (
          <div 
            className="mb-8 rounded-xl p-6"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <h3 
                  className={`${interTight.className} text-lg font-normal`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  Mentor
                </h3>
              </div>
              
              {/* Табы */}
              <div className="flex border-b mb-4" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                <button
                  onClick={() => setMentorTab('chat')}
                  className={`px-4 py-2 text-sm font-medium transition-colors relative ${
                    mentorTab === 'chat'
                      ? 'border-b-2'
                      : ''
                  }`}
                  style={mentorTab === 'chat' 
                    ? { borderColor: '#FFFFFF', color: '#FFFFFF' }
                    : { color: 'rgba(255, 255, 255, 0.6)' }
                  }
                >
                  <MessageSquare 
                    className="w-4 h-4 inline mr-2"
                    style={{ color: mentorTab === 'chat' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.6)' }}
                  />
                  <span style={mentorTab === 'chat' ? { color: '#FFFFFF' } : { color: 'rgba(255, 255, 255, 0.6)' }}>
                    Chat
                  </span>
                </button>
                <button
                  onClick={() => setMentorTab('goals')}
                  className={`px-4 py-2 text-sm font-medium transition-colors relative ${
                    mentorTab === 'goals'
                      ? 'border-b-2'
                      : ''
                  }`}
                  style={mentorTab === 'goals' 
                    ? { borderColor: '#FFFFFF', color: '#FFFFFF' }
                    : { color: 'rgba(255, 255, 255, 0.6)' }
                  }
                >
                  <Target 
                    className="w-4 h-4 inline mr-2"
                    style={{ color: mentorTab === 'goals' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.6)' }}
                  />
                  <span style={mentorTab === 'goals' ? { color: '#FFFFFF' } : { color: 'rgba(255, 255, 255, 0.6)' }}>
                    My goals
                  </span>
                  {mentorGoals.filter(g => {
                    const deadline = new Date(g.deadline)
                    const now = new Date()
                    return g.status !== 'completed' && deadline < now
                  }).length > 0 && (
                    <span 
                      className="ml-1 px-1.5 py-0.5 rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        color: '#FFFFFF'
                      }}
                    >
                      {mentorGoals.filter(g => {
                        const deadline = new Date(g.deadline)
                        const now = new Date()
                        return g.status !== 'completed' && deadline < now
                      }).length}
                    </span>
                  )}
                </button>
              </div>

              {/* Контент tabs */}
              {mentorTab === 'chat' ? (
                <div 
                  className="rounded-lg flex flex-col"
                  style={{ 
                    height: '280px',
                    backgroundColor: '#0D0512',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {mentorMessages.length > 0 ? (
                      mentorMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className="max-w-[80%] rounded-lg px-4 py-2"
                            style={{
                              backgroundColor: msg.sender === 'student'
                                ? 'rgba(255, 255, 255, 0.1)'
                                : 'rgba(255, 255, 255, 0.05)',
                              border: msg.sender === 'student'
                                ? '1px solid rgba(255, 255, 255, 0.2)'
                                : '1px solid rgba(255, 255, 255, 0.1)',
                            }}
                          >
                            <div 
                              className="text-sm whitespace-pre-wrap"
                              style={{
                                color: '#FFF',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                lineHeight: '20px',
                              }}
                            >
                              {msg.text}
                            </div>
                            {msg.files && msg.files.length > 0 && (
                              <div className="mt-1.5 space-y-1">
                                {msg.files.map((file) => (
                                  <a
                                    key={file.id}
                                    href={file.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 p-1.5 rounded text-xs transition-colors"
                                    style={{
                                      backgroundColor: msg.sender === 'student'
                                        ? 'rgba(255, 255, 255, 0.15)'
                                        : 'rgba(255, 255, 255, 0.1)',
                                      color: '#FFF',
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.backgroundColor = msg.sender === 'student'
                                        ? 'rgba(255, 255, 255, 0.2)'
                                        : 'rgba(255, 255, 255, 0.15)'
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.backgroundColor = msg.sender === 'student'
                                        ? 'rgba(255, 255, 255, 0.15)'
                                        : 'rgba(255, 255, 255, 0.1)'
                                    }}
                                  >
                                    <FileText className="w-3 h-3" />
                                    <span className="truncate">{file.name}</span>
                                  </a>
                                ))}
                              </div>
                            )}
                            <p
                              className="text-xs mt-1"
                              style={{
                                color: msg.sender === 'student' 
                                  ? 'rgba(255, 255, 255, 0.72)' 
                                  : 'rgba(255, 255, 255, 0.6)',
                                fontFamily: 'Inter, sans-serif',
                              }}
                            >
                              {new Date(msg.timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full">
                        <MessageSquare 
                          className="w-12 h-12 mb-2" 
                          style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                        />
                        <p 
                          className="text-sm mb-2"
                          style={{
                            color: 'rgba(255, 255, 255, 0.72)',
                            fontFamily: 'Inter, sans-serif',
                          }}
                        >
                          Start a conversation with your mentor
                        </p>
                      </div>
                    )}
                  </div>
                  <div 
                    className="p-4"
                    style={{
                      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    {mentorAttachedFiles.length > 0 && (
                      <div className="mb-2 flex flex-wrap gap-1.5">
                        {mentorAttachedFiles.map((file, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs"
                            style={{
                              backgroundColor: 'rgba(255, 255, 255, 0.1)',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                            }}
                          >
                            <FileText className="w-3 h-3" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                            <span 
                              className="truncate max-w-[120px]"
                              style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                            >
                              {file.name}
                            </span>
                            <button
                              onClick={() => {
                                setMentorAttachedFiles(prev => prev.filter((_, i) => i !== index))
                              }}
                              className="ml-0.5 p-0.5 rounded transition-colors"
                              style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                                e.currentTarget.style.color = '#FFF'
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent'
                                e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                              }}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <input
                        ref={mentorFileInputRef}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files) {
                            const newFiles = Array.from(e.target.files)
                            setMentorAttachedFiles(prev => [...prev, ...newFiles])
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => mentorFileInputRef.current?.click()}
                        className="px-3 py-2 rounded-lg transition-colors"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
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
                      >
                        <Paperclip className="w-4 h-4" />
                      </button>
                      <input
                        type="text"
                        value={mentorMessageText}
                        onChange={(e) => setMentorMessageText(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault()
                            handleSendMentorMessage()
                          }
                        }}
                        placeholder="Enter a message..."
                        className="flex-1 px-4 py-2 rounded-lg focus:outline-none transition-all"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleSendMentorMessage}
                        disabled={!mentorMessageText.trim() && mentorAttachedFiles.length === 0}
                        className="px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                          background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                          color: '#FFF',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 600,
                          border: 'none',
                        }}
                        onMouseEnter={(e) => {
                          if (!e.currentTarget.disabled) {
                            e.currentTarget.style.opacity = '0.9'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!e.currentTarget.disabled) {
                            e.currentTarget.style.opacity = '1'
                          }
                        }}
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                  {mentorGoals.length > 0 ? (
                    mentorGoals.map((goal) => {
                      const deadline = new Date(goal.deadline)
                      const now = new Date()
                      const isOverdue = goal.status !== 'completed' && deadline < now
                      const status = isOverdue ? 'overdue' : goal.status
                      
                      const getStatusBadge = () => {
                        switch (status) {
                          case 'completed':
                            return (
                              <div 
                                className="text-xs px-2 py-1 rounded"
                                style={{
                                  backgroundColor: 'rgba(128, 31, 219, 0.1)',
                                  color: '#801FDB',
                                }}
                              >
                                Completed
                              </div>
                            )
                          case 'in_progress':
                            return (
                              <div 
                                className="text-xs px-2 py-1 rounded text-gradient"
                                style={{
                                  backgroundColor: 'rgba(128, 31, 219, 0.1)',
                                }}
                              >
                                In progress
                              </div>
                            )
                          case 'overdue':
                            return (
                              <div 
                                className="text-xs px-2 py-1 rounded"
                                style={{
                                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                  color: '#EF4444',
                                }}
                              >
                                Overdue
                              </div>
                            )
                          default:
                            return (
                              <div 
                                className="text-xs px-2 py-1 rounded"
                                style={{
                                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                  color: 'rgba(255, 255, 255, 0.72)',
                                }}
                              >
                                Pending
                              </div>
                            )
                        }
                      }
                      
                      return (
                        <div
                          key={goal.id}
                          className="p-4 rounded-lg"
                          style={{
                            backgroundColor: isOverdue
                              ? 'rgba(239, 68, 68, 0.05)'
                              : status === 'completed'
                              ? 'rgba(16, 185, 129, 0.05)'
                              : 'rgba(255, 255, 255, 0.05)',
                            border: isOverdue
                              ? '1px solid rgba(239, 68, 68, 0.2)'
                              : status === 'completed'
                              ? '1px solid rgba(16, 185, 129, 0.2)'
                              : '1px solid rgba(255, 255, 255, 0.1)',
                          }}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h4 
                              className="font-semibold text-sm"
                              style={{ color: '#FFF' }}
                            >
                              {goal.title}
                            </h4>
                            {getStatusBadge()}
                          </div>
                          {goal.description && (
                            <p 
                              className="text-xs mb-2"
                              style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                            >
                              {goal.description}
                            </p>
                          )}
                          <div 
                            className="flex items-center gap-2 text-xs"
                            style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                          >
                            <Calendar className="w-3 h-3" />
                            <span>
                              Deadline: {deadline.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                            {isOverdue && (
                              <span 
                                className="font-medium"
                                style={{ color: '#EF4444' }}
                              >
                                (Overdue by {Math.ceil((now.getTime() - deadline.getTime()) / (1000 * 60 * 60 * 24))} days)
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="text-center py-8">
                      <Target 
                        className="w-8 h-8 mx-auto mb-2" 
                        style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                      />
                      <p 
                        className="text-sm"
                        style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                      >
                        No active goals from your mentor
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Statistics: Friends, Groups, Competitions */}
        {!isEditing && !isPartner && !isJudge && isSectionVisible('friends') && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* My friends */}
            <div 
              className="relative rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              {isOwnProfile && (
                <div className="absolute top-4 right-4">
                  <button
                    onClick={() => handleToggleVisibility('friends')}
                    className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                    title={visibilitySettings.friends ? 'Make private' : 'Make public'}
                  >
                    {visibilitySettings.friends ? (
                      <Globe className="w-4 h-4" style={{ color: '#FFF' }} />
                    ) : (
                      <Lock className="w-4 h-4" style={{ color: '#FFF' }} />
                    )}
                  </button>
                </div>
              )}
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <img src="/new-icons/friends-icon.png" alt="" className="w-10 h-10 object-contain" style={{ mixBlendMode: 'lighten' }} />
                    <div className="flex items-center gap-2">
                      <h3 
                        className={`${interTight.className} text-lg font-normal`}
                        style={{
                          color: '#FFF',
                          fontFamily: 'Inter Tight, sans-serif',
                        }}
                      >
                        {isOwnProfile ? 'My friends' : 'Friends'}
                      </h3>
                      {isOwnProfile && (
                        <div 
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                          }}
                        >
                          <span className="text-gradient font-medium">
                            {visibilitySettings.friends ? 'Public' : 'Private'}
                          </span>
                        </div>
                      )}
                    </div>
                    {isOwnProfile && friendRequests.length > 0 && (
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-semibold ml-2"
                        style={{
                          background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                          color: '#FFF',
                        }}
                      >
                        {friendRequests.length}
                      </div>
                    )}
                  </div>
                </div>

                {/* Friend requests (только для своего профиля) */}
                {isOwnProfile && friendRequests.length > 0 && (
                  <div 
                    className="mb-6 pb-6 border-b"
                    style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Bell className="w-4 h-4" style={{ color: '#FFF' }} />
                      <h4 
                        className="text-sm font-semibold"
                        style={{ color: '#FFF' }}
                      >
                        Friend requests
                      </h4>
                    </div>
                    {isLoadingFriendRequests ? (
                      <div className="flex items-center justify-center py-2">
                        <Loader2 className="w-4 h-4 animate-spin text-gradient" />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {friendRequests.map((request) => (
                          <div
                            key={request.id}
                            className="flex items-center gap-2 p-2 rounded-lg"
                            style={{
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            }}
                          >
                            <div
                              onClick={() => handleFriendClick(request)}
                              className="flex items-center gap-2 flex-1 cursor-pointer min-w-0"
                            >
                              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                                {request.avatar ? (
                                  <img
                                    src={request.avatar}
                                    alt={request.name}
                                    className="w-8 h-8 rounded-full object-cover"
                                  />
                                ) : (
                                  <User className="w-4 h-4 text-white" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p 
                                  className="font-medium truncate text-sm"
                                  style={{ color: '#FFF' }}
                                >
                                  {request.name}
                                </p>
                                {request.username && (
                                  <p 
                                    className="text-xs truncate"
                                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                                  >
                                    @{request.username}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                              <button
                                onClick={() => handleAcceptFriendRequest(request.id)}
                                className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg transition-colors"
                                style={{
                                  backgroundColor: 'rgba(128, 31, 219, 0.1)',
                                  border: '1px solid rgba(128, 31, 219, 0.2)',
                                  color: '#801FDB',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(128, 31, 219, 0.2)'
                                  e.currentTarget.style.borderColor = 'rgba(128, 31, 219, 0.3)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(128, 31, 219, 0.1)'
                                  e.currentTarget.style.borderColor = 'rgba(128, 31, 219, 0.2)'
                                }}
                              >
                                <Check className="w-4 h-4" style={{ color: '#801FDB' }} />
                              </button>
                              <button
                                onClick={() => handleRejectFriendRequest(request.id)}
                                className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg transition-colors"
                                style={{
                                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                  border: '1px solid rgba(239, 68, 68, 0.2)',
                                  color: '#EF4444',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                                  e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'
                                  e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.2)'
                                }}
                              >
                                <UserX className="w-4 h-4" style={{ color: '#EF4444' }} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Список друзей */}
                {isLoadingFriends ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="w-5 h-5 animate-spin text-gradient" />
                  </div>
                ) : friends.length > 0 ? (
                  <div className="space-y-3">
                    {friends.slice(0, 3).map((friend) => (
                      <div
                        key={friend.id}
                        onClick={() => handleFriendClick(friend)}
                        className="flex items-center gap-3 p-2 rounded-lg transition-colors cursor-pointer"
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
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                          {friend.avatar ? (
                            <img
                              src={friend.avatar}
                              alt={friend.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <User className="w-5 h-5 text-white" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p 
                            className="font-medium truncate"
                            style={{ color: '#FFF' }}
                          >
                            {friend.name}
                          </p>
                          {friend.username && (
                            <p 
                              className="text-sm truncate"
                              style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                            >
                              @{friend.username}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p 
                    className="text-sm text-center py-4"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    {isOwnProfile ? 'You have no friends yet' : 'No friends'}
                  </p>
                )}
                {isOwnProfile && (
                  <button
                    onClick={() => setIsAddFriendModalOpen(true)}
                    className="w-full mt-4 px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 600,
                      border: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Add friend</span>
                  </button>
                )}
              </div>
            </div>

            {/* Лидерборд (instead of «Мои группы» in the personal cabinet) / Groups (для гостевого просмотра) */}
            {isSectionVisible('groups') && (
              isOwnProfile ? (
                <div 
                  className="relative rounded-xl overflow-hidden"
                  style={{
                    backgroundColor: '#0B0B0B',
                  }}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between p-4" style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                    <h3 
                      className={`${interTight.className} text-xl font-medium`}
                      style={{ color: '#FFF' }}
                    >
                      Rating
                    </h3>
                    <Link
                      href="/competitions#rating"
                      className="text-sm font-medium px-3 py-1.5 rounded-lg transition-all"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.12)',
                        color: '#FFF',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.18)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'}
                    >
                      Full table
                    </Link>
                  </div>

                  {/* Filters */}
                  <div className="px-4 pb-3 flex flex-col gap-3">
                    {/* Period Toggle */}
                    <div 
                      className="flex p-1 rounded-lg self-start"
                      style={{ backgroundColor: '#151519' }}
                    >
                      <button
                        onClick={() => setLeaderboardPeriodFilter('month')}
                        className="px-3 py-1.5 rounded-md text-sm font-medium transition-all"
                        style={{
                          backgroundColor: leaderboardPeriodFilter === 'month' ? '#FFF' : 'transparent',
                          color: leaderboardPeriodFilter === 'month' ? '#1A1A1F' : '#FFF',
                        }}
                      >
                        This month
                      </button>
                      <button
                        onClick={() => setLeaderboardPeriodFilter('all')}
                        className="px-3 py-1.5 rounded-md text-sm font-medium transition-all"
                        style={{
                          backgroundColor: leaderboardPeriodFilter === 'all' ? '#FFF' : 'transparent',
                          color: leaderboardPeriodFilter === 'all' ? '#1A1A1F' : '#FFF',
                        }}
                      >
                        All time
                      </button>
                    </div>

                    {/* Category Filters */}
                    <div 
                      className="flex gap-2 overflow-x-auto pb-1"
                      style={{
                        WebkitOverflowScrolling: 'touch',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                      }}
                    >
                      {([
                        { key: 'global', label: 'Global' },
                        { key: 'algotrading', label: 'Algotrading' },
                        { key: 'uxui', label: 'UX/UI' },
                        { key: 'ml', label: 'ML Competition' },
                        { key: 'finance', label: 'Finance' },
                      ] as const).map((cat) => (
                        <button
                          key={cat.key}
                          onClick={(e) => {
                            setLeaderboardCategoryFilter(cat.key)
                            e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
                          }}
                          className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex-shrink-0"
                          style={{
                            backgroundColor: leaderboardCategoryFilter === cat.key ? '#FFF' : '#151519',
                            color: leaderboardCategoryFilter === cat.key ? '#1A1A1F' : '#FFF',
                          }}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Table Header */}
                  <div 
                    style={{ 
                      display: 'grid', 
                      gridTemplateColumns: '260px 1fr 80px', 
                      padding: '0 16px',
                      marginTop: '30px',
                      marginBottom: '10px',
                    }}
                  >
                    <span style={{ color: 'rgba(255, 255, 255, 0.56)', fontSize: '12px', fontWeight: 500, textTransform: 'uppercase' }}>Rank</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.56)', fontSize: '12px', fontWeight: 500, textTransform: 'uppercase' }}>Participant</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.56)', fontSize: '12px', fontWeight: 500, textTransform: 'uppercase', textAlign: 'right' }}>Points</span>
                  </div>

                  {/* Table Body */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '0 8px 8px' }}>
                    {isLoadingLeaderboard ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'rgba(255,255,255,0.5)' }} />
                      </div>
                    ) : (
                      <>
                        {/* Топ-4 позиции */}
                        {[1, 2, 3, 4].map((pos) => {
                          const user = leaderboardUsers[pos - 1]
                          return (
                            <div
                              key={pos}
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '260px 1fr 80px',
                                alignItems: 'center',
                                padding: '10px 16px',
                                minHeight: '61px',
                                backgroundColor: 'rgba(0, 0, 0, 0.56)',
                                borderRadius: '8px',
                              }}
                            >
                              {/* Rank */}
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                                <span style={{ color: '#FFF', fontSize: '24px', fontWeight: 500, lineHeight: '28px' }}>{user?.position || pos}</span>
                                {pos === 1 && <div style={{ width: '12px', height: '5px', borderRadius: '8px', backgroundColor: '#ffd900' }} />}
                                {pos === 2 && <div style={{ width: '12px', height: '5px', borderRadius: '8px', backgroundColor: '#a1a1a1' }} />}
                                {pos === 3 && <div style={{ width: '12px', height: '5px', borderRadius: '8px', backgroundColor: '#bc6d00' }} />}
                              </div>
                              
                              {/* Participant */}
                              <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
                                {user ? (
                                  <Link href={`/id/${user.id}`} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px', textDecoration: 'none', minWidth: 0 }}>
                                    <div 
                                      style={{ 
                                        width: '40px', 
                                        height: '40px', 
                                        minWidth: '40px',
                                        borderRadius: '12px', 
                                        overflow: 'hidden',
                                        flexShrink: 0,
                                        background: user.avatar ? 'transparent' : 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                      }}
                                    >
                                      {user.avatar ? (
                                        <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                      ) : (
                                        <span style={{ color: '#fff', fontSize: '16px', fontWeight: 500 }}>{user.name.charAt(0).toUpperCase()}</span>
                                      )}
                                    </div>
                                    <span style={{ color: '#FFF', fontSize: '20px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</span>
                                  </Link>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px' }}>
                                    <div 
                                      style={{ 
                                        width: '40px', 
                                        height: '40px', 
                                        minWidth: '40px',
                                        borderRadius: '12px', 
                                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'rgba(255, 255, 255, 0.4)',
                                      }}
                                    >
                                      <UserPlus size={20} />
                                    </div>
                                    <span style={{ color: 'rgba(255, 255, 255, 0.56)', fontSize: '20px', fontWeight: 500 }}>Open spot</span>
                                  </div>
                                )}
                              </div>
                              
                              {/* Points */}
                              <span style={{ color: '#FFF', fontSize: '20px', fontWeight: 500, textAlign: 'right' }}>
                                {user ? user.score.toFixed(4) : '—'}
                              </span>
                            </div>
                          )
                        })}

                        {/* Текущий пользователь (outside топ-4) */}
                        {session?.user && !leaderboardUsers.some((u) => u.isCurrentUser) && (
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '260px 1fr 80px',
                              alignItems: 'center',
                              padding: '10px 16px',
                              minHeight: '61px',
                              backgroundColor: 'rgba(0, 0, 0, 0.56)',
                              borderRadius: '8px',
                            }}
                          >
                            {/* Rank + badge You */}
                            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '40px' }}>
                              <span style={{ color: '#FFF', fontSize: '24px', fontWeight: 500, lineHeight: '28px' }}>{currentUserPosition?.position || '—'}</span>
                              <span style={{ color: 'rgba(255, 255, 255, 0.56)', fontSize: '16px', fontWeight: 500 }}>You</span>
                            </div>
                            
                            {/* Participant */}
                            <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
                              <Link href="/profile" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px', textDecoration: 'none', minWidth: 0 }}>
                                <div 
                                  style={{ 
                                    width: '40px', 
                                    height: '40px', 
                                    minWidth: '40px',
                                    borderRadius: '12px', 
                                    overflow: 'hidden',
                                    flexShrink: 0,
                                    background: (profile?.avatar || (session.user as any)?.image) ? 'transparent' : 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  {(profile?.avatar || (session.user as any)?.image) ? (
                                    <img src={profile?.avatar || (session.user as any).image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                  ) : (
                                    <span style={{ color: '#fff', fontSize: '16px', fontWeight: 500 }}>{(session.user.name || 'U').charAt(0).toUpperCase()}</span>
                                  )}
                                </div>
                                <span style={{ color: '#FFF', fontSize: '20px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{session.user.name || 'You'}</span>
                              </Link>
                            </div>
                            
                            {/* Points */}
                            <span style={{ color: '#FFF', fontSize: '20px', fontWeight: 500, textAlign: 'right' }}>
                              {currentUserPosition ? currentUserPosition.score.toFixed(4) : '—'}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ) : (
              <div 
              className="relative rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <UsersRound className="w-5 h-5" style={{ color: '#FFF' }} />
                    <h3 
                      className={`${interTight.className} text-lg font-normal`}
                      style={{ color: '#FFF', fontFamily: 'Inter Tight, sans-serif' }}
                    >
                      Groups
                    </h3>
                  </div>
                {mockGroups.length > 0 ? (
                  <div className="space-y-3">
                    {mockGroups.slice(0, 3).map((group) => (
                      <Link
                        key={group.id}
                        href={`/groups/${group.id}`}
                        className="block p-3 rounded-lg transition-colors cursor-pointer"
                        style={{
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        }}
                      >
                        <h4 
                          className="font-semibold mb-1 truncate"
                          style={{ color: '#FFF' }}
                        >
                          {group.name}
                        </h4>
                        <p 
                          className="text-xs mb-2 line-clamp-2"
                          style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                        >
                          {group.description}
                        </p>
                        <div 
                          className="flex items-center gap-1 text-xs"
                          style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                        >
                          <Users className="w-3 h-3" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                          <span>{group.membersCount} {getPluralForm(group.membersCount, 'member', 'members', 'members')}</span>
                        </div>
                      </Link>
                    ))}
                    {mockGroups.length > 3 && (
                      <Link
                        href="/profile"
                        className="block text-center text-sm text-gradient font-medium py-2"
                      >
                        Show all groups ({mockGroups.length})
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 text-sm mb-3">
                      No groups
                    </p>
                  </div>
                )}
                </div>
              </div>
              )
            )}

            {/* My competitions */}
            {isSectionVisible('competitions') && (
              <div 
              className="relative rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
                {isOwnProfile && (
                  <div className="absolute top-4 right-4">
                    <button
                      onClick={() => handleToggleVisibility('competitions')}
                      className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                      title={visibilitySettings.competitions ? 'Make private' : 'Make public'}
                    >
                      {visibilitySettings.competitions ? (
                        <Globe className="w-4 h-4" style={{ color: '#FFF' }} />
                      ) : (
                        <Lock className="w-4 h-4" style={{ color: '#FFF' }} />
                      )}
                    </button>
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <img src="/new-icons/competitions-icon.png" alt="" className="w-10 h-10 object-contain" style={{ mixBlendMode: 'lighten' }} />
                    <div className="flex items-center gap-2">
                      <h3 
                        className={`${interTight.className} text-lg font-normal`}
                        style={{
                          color: '#FFF',
                          fontFamily: 'Inter Tight, sans-serif',
                        }}
                      >
                        {isOwnProfile ? 'My competitions' : 'Competitions'}
                      </h3>
                      {isOwnProfile && (
                        <div 
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                          }}
                        >
                          <span className="text-gradient font-medium">
                            {visibilitySettings.competitions ? 'Public' : 'Private'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                {isLoadingCompetitions ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                  </div>
                ) : userCompetitions.length > 0 ? (
                  <div className="space-y-3">
                    {userCompetitions.map((comp) => (
                      <div
                        key={comp.id}
                        className="p-3 rounded-lg transition-colors cursor-pointer"
                        style={{
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        }}
                        onClick={() => router.push(`/competitions/${comp.id}`)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 
                            className="font-semibold flex-1 text-sm truncate"
                            style={{ color: '#FFF' }}
                          >
                            {comp.title}
                          </h4>
                          <div
                            className="ml-2 flex-shrink-0 px-2 py-0.5 rounded text-xs font-medium"
                            style={
                              comp.status === 'active'
                                ? {
                                    backgroundColor: 'rgba(128, 31, 219, 0.1)',
                                    color: '#801FDB',
                                    border: '1px solid rgba(128, 31, 219, 0.2)',
                                  }
                                : comp.status === 'completed'
                                ? {
                                    backgroundColor: 'rgba(128, 31, 219, 0.1)',
                                    color: '#801FDB',
                                    border: '1px solid rgba(128, 31, 219, 0.2)',
                                  }
                                : {
                                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                    color: 'rgba(255, 255, 255, 0.72)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                  }
                            }
                          >
                            {comp.status === 'active'
                              ? 'Active'
                              : comp.status === 'completed'
                              ? 'Completed'
                              : 'Pending'}
                          </div>
                        </div>
                        <div 
                          className="flex items-center gap-3 text-xs"
                          style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                        >
                          {comp.rank && (
                            <div className="flex items-center gap-1">
                              <Trophy className="w-3 h-3" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                              <span>#{comp.rank}</span>
                            </div>
                          )}
                          {comp.score !== undefined && (
                            <div className="flex items-center gap-1">
                              <TrendingUp className="w-3 h-3" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                              <span>{comp.score}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div 
                    className="flex flex-col items-center justify-center py-6"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    <Trophy className="w-8 h-8 mb-2 opacity-50" />
                    <p className="text-sm text-center">You are not participating in any competitions yet</p>
                    <Link href="/competitions">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="mt-2"
                        style={{ color: '#801FDB' }}
                      >
                        Choose a competition
                      </Button>
                    </Link>
                  </div>
                )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Основной контент in the grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Боковая панель со статистикой */}
          <div className="lg:col-span-1 space-y-6">
            {/* Statistics */}
            {!isPartner && !isMentor && !isJudge && isSectionVisible('stats') && (
              <div 
              className="relative rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
                {isOwnProfile && (
                  <div className="absolute top-4 right-4">
                    <button
                      onClick={() => handleToggleVisibility('stats')}
                      className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                      title={visibilitySettings.stats ? 'Make private' : 'Make public'}
                    >
                      {visibilitySettings.stats ? (
                        <Globe className="w-4 h-4" style={{ color: '#FFF' }} />
                      ) : (
                        <Lock className="w-4 h-4" style={{ color: '#FFF' }} />
                      )}
                    </button>
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <h3 
                      className={`${interTight.className} font-normal`}
                      style={{
                        color: '#FFF',
                        fontFamily: 'Inter Tight, sans-serif',
                      }}
                    >
                      Statistics
                    </h3>
                    {isOwnProfile && (
                      <div 
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        <span className="text-gradient font-medium">
                          {visibilitySettings.stats ? 'Public' : 'Private'}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Entries:</span>
                      <span 
                        className="font-semibold"
                        style={{ color: '#FFF' }}
                      >
                        {mockStats.competitionsParticipated}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Wins:</span>
                      <span className="font-semibold text-gradient">
                        {mockStats.competitionsWon}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Solutions:</span>
                      <span 
                        className="font-semibold"
                        style={{ color: '#FFF' }}
                      >
                        {mockStats.solutionsSubmitted}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total score:</span>
                      <span className="font-semibold text-gradient">
                        {mockStats.totalScore}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Календарь */}
            {isOwnProfile && (
              <CalendarWidget />
            )}

          </div>

          {/* Основной контент */}
          <div className="lg:col-span-2 space-y-6">
            {/* Solution history */}
            {!isPartner && !isMentor && !isJudge && (isOwnProfile || isSectionVisible('solutions')) && (
              <div 
              className="relative rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
                {isOwnProfile && (
                  <div className="absolute top-4 right-4">
                    <button
                      onClick={() => handleToggleVisibility('solutions')}
                      className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                      title={visibilitySettings.solutions ? 'Make private' : 'Make public'}
                    >
                      {visibilitySettings.solutions ? (
                        <Globe className="w-4 h-4" style={{ color: '#FFF' }} />
                      ) : (
                        <Lock className="w-4 h-4" style={{ color: '#FFF' }} />
                      )}
                    </button>
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <h2 
                        className={`${interTight.className} text-2xl font-normal`}
                        style={{
                          color: '#FFF',
                          fontFamily: 'Inter Tight, sans-serif',
                        }}
                      >
                        Solution history
                      </h2>
                      {isOwnProfile && (
                        <div 
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                          }}
                        >
                          <span className="text-gradient font-medium">
                            {visibilitySettings.solutions ? 'Public' : 'Private'}
                          </span>
                        </div>
                      )}
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      style={{ color: '#FFF' }}
                    >
                      All solutions
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {mockSolutions.map((solution) => (
                      <div
                        key={solution.id}
                        className="p-3 rounded-lg transition-colors cursor-pointer"
                        style={{
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h4 
                              className="font-semibold text-sm mb-1 truncate"
                              style={{ color: '#FFF' }}
                            >
                              {solution.competitionTitle}
                            </h4>
                            <p 
                              className="text-xs mb-2"
                              style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                            >
                              {new Date(solution.submittedAt).toLocaleString('ru-RU')}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                            <div className="text-right">
                              <div 
                                className="font-semibold text-gradient"
                                style={{ fontSize: '14px' }}
                              >
                                {solution.score}
                              </div>
                              <div 
                                className="text-xs px-2 py-0.5 rounded mt-1"
                                style={{
                                  backgroundColor: 'rgba(128, 31, 219, 0.1)',
                                  color: '#801FDB',
                                }}
                              >
                                {solution.status}
                              </div>
                            </div>
                            <button
                              className="p-2 rounded transition-colors"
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
                              <FileText className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Courses in progress */}
            {!isPartner && !isMentor && !isJudge && (isOwnProfile || isSectionVisible('courses')) && (
              <div 
                className="relative rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                {isOwnProfile && (
                  <div className="absolute top-4 right-4">
                    <button
                      onClick={() => handleToggleVisibility('courses')}
                      className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                      title={visibilitySettings.courses ? 'Make private' : 'Make public'}
                    >
                      {visibilitySettings.courses ? (
                        <Globe className="w-4 h-4" style={{ color: '#FFF' }} />
                      ) : (
                        <Lock className="w-4 h-4" style={{ color: '#FFF' }} />
                      )}
                    </button>
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <h2 
                        className={`${interTight.className} text-2xl font-normal`}
                        style={{
                          color: '#FFF',
                          fontFamily: 'Inter Tight, sans-serif',
                        }}
                      >
                        Courses in progress
                      </h2>
                      {isOwnProfile && (
                        <div 
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                          }}
                        >
                          <span className="text-gradient font-medium">
                            {visibilitySettings.courses ? 'Public' : 'Private'}
                          </span>
                        </div>
                      )}
                    </div>
                    <Link href="/tools?tab=courses">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        style={{ color: '#FFF' }}
                      >
                        All courses
                      </Button>
                    </Link>
                  </div>
                  <div className="space-y-3">
                    {isLoadingCourses ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                      </div>
                    ) : userCourses.length === 0 ? (
                      <div 
                        className="flex flex-col items-center justify-center py-6"
                        style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                      >
                        <BookOpen className="w-8 h-8 mb-2 opacity-50" />
                        <p className="text-sm text-center">You are not enrolled in any courses yet</p>
                        <Link href="/tools?tab=courses">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="mt-2"
                            style={{ color: '#801FDB' }}
                          >
                            Choose a course
                          </Button>
                        </Link>
                      </div>
                    ) : userCourses.map((course) => (
                      <Link
                        key={course.id}
                        href={course.lastLessonId ? `/tools/${course.id}/study/${course.lastLessonId}` : `/tools/${course.id}/study`}
                        className="block p-3 rounded-lg transition-colors"
                        style={{
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 
                                className="font-semibold text-sm"
                                style={{ color: '#FFF' }}
                              >
                                {course.title}
                              </h4>
                              {course.completed && (
                                <CheckCircle className="w-4 h-4" style={{ color: '#801FDB' }} />
                              )}
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
                              <div
                                className="h-2 rounded-full transition-all"
                                style={{
                                  width: `${course.progress}%`,
                                  background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                                }}
                              />
                            </div>
                            <p 
                              className="text-xs"
                              style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                            >
                              {course.completed && course.completedAt
                                ? `Completed ${new Date(course.completedAt).toLocaleDateString('en-US')}`
                                : course.startedAt
                                ? `Started ${new Date(course.startedAt).toLocaleDateString('en-US')}`
                                : 'Not started'
                              }
                            </p>
                          </div>
                          <div className="ml-4 flex-shrink-0">
                            <div 
                              className="text-right font-semibold"
                              style={{ 
                                color: course.completed ? '#801FDB' : '#FFF',
                                fontSize: '14px' 
                              }}
                            >
                              {course.progress}%
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        </div>
      </section>

      {/* Модальное окно добавления друга */}
      {isAddFriendModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div 
            className="w-full max-w-md rounded-xl p-6"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 
                  className={`${interTight.className} text-xl font-normal`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                  }}
                >
                  Add friend
                </h3>
                <button
                  onClick={() => {
                    setIsAddFriendModalOpen(false)
                    setAddFriendInput('')
                    setAddFriendError(null)
                    setSearchResults([])
                    setShowSuggestions(false)
                  }}
                  className="p-2 rounded-lg transition-colors"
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
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Username or Email
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 z-10" />
                    <Input
                      type="text"
                      placeholder="Enter a username or email"
                      value={addFriendInput}
                      onChange={(e) => {
                        setAddFriendInput(e.target.value)
                        setAddFriendError(null)
                        setShowSuggestions(true)
                      }}
                      onFocus={() => {
                        if (searchResults.length > 0) {
                          setShowSuggestions(true)
                        }
                      }}
                      onBlur={() => {
                        // Задержка, so click по предложению успел Weаботать
                        setTimeout(() => setShowSuggestions(false), 200)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddFriend()
                        } else if (e.key === 'Escape') {
                          setShowSuggestions(false)
                        }
                      }}
                      className="pl-10"
                      disabled={isAddingFriend}
                    />
                    {/* Dropdown список предложений */}
                    {showSuggestions && searchResults.length > 0 && (
                      <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {isSearching ? (
                          <div className="p-3 text-center text-sm text-gray-500">
                            <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                            Search...
                          </div>
                        ) : (
                          searchResults.map((user) => (
                            <button
                              key={user.id}
                              type="button"
                              onClick={() => handleSelectUser(user)}
                              className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                            >
                              <div className="flex items-center gap-3">
                                {user.avatar ? (
                                  <img
                                    src={user.avatar}
                                    alt={user.name}
                                    className="w-8 h-8 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                                    <User className="w-4 h-4 text-gray-500" />
                                  </div>
                                )}
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium text-gray-900 truncate">
                                    {user.name}
                                  </div>
                                  <div className="text-sm text-gray-500 truncate">
                                    {user.username && `@${user.username}`}
                                    {user.username && user.email && ' • '}
                                    {user.email}
                                  </div>
                                </div>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                    {showSuggestions && !isSearching && searchResults.length === 0 && addFriendInput.trim().length >= 2 && (
                      <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm text-gray-500 text-center">
                        No users found
                      </div>
                    )}
                  </div>
                  {addFriendError && (
                    <p className="mt-2 text-sm text-red-600">{addFriendError}</p>
                  )}
                  <p className="mt-2 text-xs text-gray-500">
                    Enter a username (e.g. @username) or user email
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddFriend()}
                    disabled={isAddingFriend || !addFriendInput.trim()}
                    className="flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      background: isAddingFriend || !addFriendInput.trim() 
                        ? 'rgba(255, 255, 255, 0.1)' 
                        : 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                    }}
                    onMouseEnter={(e) => {
                      if (!isAddingFriend && addFriendInput.trim()) {
                        e.currentTarget.style.opacity = '0.9'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isAddingFriend && addFriendInput.trim()) {
                        e.currentTarget.style.opacity = '1'
                      }
                    }}
                  >
                    {isAddingFriend ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        Add friend
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setIsAddFriendModalOpen(false)
                      setAddFriendInput('')
                      setAddFriendError(null)
                      setSearchResults([])
                      setShowSuggestions(false)
                    }}
                    disabled={isAddingFriend}
                    className="px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: 'rgba(255, 255, 255, 0.72)',
                    }}
                    onMouseEnter={(e) => {
                      if (!isAddingFriend) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                        e.currentTarget.style.color = '#FFF'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isAddingFriend) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                      }
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно блокировки пользователя */}
      {isAdmin && !isOwnProfile && (
        <>
          <BlockUserModal
            isOpen={isBlockUserModalOpen}
            onClose={() => setIsBlockUserModalOpen(false)}
            userName={profile.name}
            userId={profile.id}
            onBlock={handleBlockUser}
          />
          
          {/* Модальное окно разблокировки пользователя */}
          {isUnblockUserModalOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
              onClick={() => setIsUnblockUserModalOpen(false)}
            >
              <div 
                className="w-full max-w-md rounded-xl p-6" 
                onClick={(e) => e.stopPropagation()}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 
                      className={`${interTight.className} text-xl font-normal`}
                      style={{
                        color: '#FFF',
                        fontFamily: 'Inter Tight, sans-serif',
                      }}
                    >
                      Unblock user
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsUnblockUserModalOpen(false)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">User:</p>
                    <p className="font-semibold text-gray-900">{profile.name}</p>
                    {profile.blockReason && (
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        <p className="text-xs text-gray-500 mb-1">Block reason:</p>
                        <p className="text-sm text-gray-700">
                          {(() => {
                            const reasons: Record<string, string> = {
                              spam: 'Spam',
                              harassment: 'Harassment',
                              fake_account: 'Fake account',
                              violation_of_rules: 'Rules violation',
                              inappropriate_content: 'Inappropriate content',
                              other: 'Other',
                            }
                            return reasons[profile.blockReason as string] || profile.blockReason
                          })()}
                        </p>
                        {profile.blockComment && (
                          <p className="text-xs text-gray-500 mt-1">
                            Comment: {profile.blockComment}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Comment (optional)
                    </label>
                    <textarea
                      value={unblockComment}
                      onChange={(e) => setUnblockComment(e.target.value)}
                      placeholder="Specify the reason for unblocking (optional)..."
                      rows={3}
                      disabled={isUnblocking}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      The comment will be saved in the unblock history
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="primary"
                      onClick={async () => {
                        try {
                          await handleUnblockUser(unblockComment.trim())
                        } catch (error: any) {
                          alert(error.message || 'Error unblocking user')
                        }
                      }}
                      disabled={isUnblocking}
                      className="flex-1"
                    >
                      {isUnblocking ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Unblocking...
                        </>
                      ) : (
                        <>
                          <Unlock className="w-4 h-4 mr-2" />
                          Unblock
                        </>
                      )}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setIsUnblockUserModalOpen(false)
                        setUnblockComment('')
                      }}
                      disabled={isUnblocking}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
