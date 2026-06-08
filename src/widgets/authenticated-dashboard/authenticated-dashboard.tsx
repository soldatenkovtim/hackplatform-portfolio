'use client'

import { useState, useEffect, useLayoutEffect, useMemo, useRef, type ChangeEvent, type ReactNode } from 'react'
import {
  format,
  startOfMonth,
  eachDayOfInterval,
  isSameMonth,
  startOfWeek,
  addMonths,
  subMonths,
  isSameDay,
  startOfDay,
  addDays,
} from 'date-fns'
import { ru } from 'date-fns/locale'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { formatRelativeTime, getPluralForm } from '@/shared/lib/utils'
import {
  clearLegacySecuritySettingsStorage,
  formatPasswordSecuritySubtitle,
  loadStoredSecuritySettings,
  saveStoredSecuritySettings,
} from '@/shared/lib/security-settings-storage'
import { getProfanityRejectionReason } from '@/shared/lib/profanity-filter'
import { emitProfileUpdated } from '@/shared/lib/profile-update-event'
import { getProfileDisplayName } from '@/shared/lib/profile-display-name'
import { SuccessModal } from '@/shared/ui/success-modal/success-modal'
import { CollaborationForm, type CollaborationProfile } from '@/features/collaboration-form'
import { Inter_Tight } from '@/shared/lib/app-fonts'
const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

import {
  User,
  UserX,
  Loader2,
  Edit,
  Settings,
  Shield,
  Building2,
  GraduationCap,
  Scale,
  Briefcase,
  BarChart3,
  Users,
  Zap,
  Mail,
  Filter,
  Pencil,
  Trash2,
  MessageCircle,
  X,
  Bell,
  ChevronLeft,
  ChevronRight,
  Lock,
  Eye,
  EyeOff,
  ChevronDown,
  Check,
  Upload,
  Globe,
} from 'lucide-react'
import { ProfileEditForm } from '@/entities/user/ui/profile-edit-form'
import {
  ProfileStatsSection,
  buildProfileStatsFromCompetitions,
  type ProfileStatItem,
} from '@/widgets/profile-stats-section'
import { ProfileLeaderboard } from '@/widgets/profile-leaderboard'
import type { BugBountyCatalogCard } from '@/shared/lib/bug-bounty/catalog'
import { getBugBountyProductTheme } from '@/features/bug-bounty/ui/bug-bounty-product-theme'
import { PASSWORD_CHANGE_REQUIRES_EMAIL_CODE } from '@/shared/config/password-change'
import {
  formatCompetitionScoreValue,
  getTradingBalanceChangeColor,
  getTradingBalanceChangeLabel,
  isTradingCompetition,
} from '@/entities/competition'
import {
  getDaysRemaining,
  parseCompetitionDate,
  parseCompetitionStartDate,
} from '@/entities/competition/lib/competition-dates'
import type { CompetitionScoringMode } from '@/entities/competition'
import { CompetitionAdjustedImage } from '@/entities/competition/ui/competition-adjusted-image'
import { ProfileCompetitionCredentialMobile } from '@/features/profile/ui/profile-competition-credential-mobile'
import { ProfileMobileActivityGlow } from '@/features/profile/ui/profile-mobile-activity-glow'

type PasswordChangeStep = 'credentials' | 'email-code' | 'new-password'

/** Временно скрыть вкладку «Notifications» on desktop настройках профиля. */
const DESKTOP_SETTINGS_SHOW_NOTIFICATIONS = false

/** Временно скрыть блок «Profile privacy» on desktop настройках. */
const DESKTOP_SETTINGS_SHOW_PRIVACY = false
const FEEDBACK_EMAIL = 'hello@hackplatform.dev'

// Review онлайн-статуса (онлайн если активность < 5 минут назад)
function isUserOnline(lastSeenAt?: string): boolean {
  if (!lastSeenAt) return true // Если no данных - считаем онлайн (текущий пользователь)
  const lastSeen = new Date(lastSeenAt)
  const now = new Date()
  const diffMinutes = (now.getTime() - lastSeen.getTime()) / (1000 * 60)
  return diffMinutes < 5
}

interface UserCompetitionCredential {
  apiKey?: string | null
  login?: string | null
  password?: string | null
  assignedAt?: string | null
}

interface UserCompetition {
  id: string
  title: string
  subtitle: string
  progress?: number
  score?: number
  status: 'in_progress' | 'completed' | 'calculating'
  scoringMode?: CompetitionScoringMode
  imageUrl: string
  profileMobileImageUrl?: string
  profileDesktopImageUrl?: string
  imageAdjustments?: import('@/entities/competition/lib/competition-image-adjustments').CompetitionImageAdjustments
  iconUrl?: string
  competitionSlug?: string
  mentorId?: string
  startDate?: string
  endDate?: string
  competitionType?: import('@/entities/competition/types').CompetitionType
  credentialActionUrl?: string
}

const PARTICIPANT_PANEL_ICON_FALLBACK = '/competitions/unicorn.png'

type ParticipantPanelEvent = {
  id: string
  title: string
  subtitle?: string
  kind: 'competition' | 'bug_bounty'
  start: Date
  end: Date
  href: string
  iconSrc: string
  iconAlt: string
  /** Картинка карточки from admin (десктоп-панель календаря) */
  cardImageSrc?: string
  imageAdjustments?: import('@/entities/competition/lib/competition-image-adjustments').CompetitionImageAdjustments
  /** Dates дедлайноat для меток on the calendar (конец соревнования / seasonа и т.п.) */
  deadlines: Date[]
}

function participantEventsOnDay(
  events: ParticipantPanelEvent[],
  day: Date,
): ParticipantPanelEvent[] {
  const dayKey = format(day, 'yyyy-MM-dd')
  return events.filter((event) =>
    event.deadlines.some((deadline) => format(deadline, 'yyyy-MM-dd') === dayKey),
  )
}

function formatParticipantEventDeadline(end: Date): string {
  const dateLabel = format(end, 'd MMMM yyyy', { locale: ru })
  return `Event ends: ${dateLabel}`
}

/** Одно предложение для карточки сессии (багбаунти — длинное описание in the catalog). */
function firstSentence(text: string): string {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (!normalized) return ''
  const match = normalized.match(/^[^.!?…]+[.!?…]?/)
  if (match) return match[0].trim()
  return normalized.length > 160 ? `${normalized.slice(0, 157)}…` : normalized
}

function bugBountyPanelSubtitle(program: BugBountyCatalogCard): string | undefined {
  const override = BUG_BOUNTY_PROFILE_CARD_OVERRIDES[program.id]?.subtitle
  const fromCatalog = firstSentence(program.subtitle)
  return fromCatalog || override
}

/** Иконка без фона карточки (не core-platformcard-bugbounty с фиолетовой подложкой). */
function bugBountyPanelIconSrc(programId: string): string {
  const theme = getBugBountyProductTheme(programId)
  return (
    theme.assets.spaceship ??
    theme.assets.myBugsEmptyIllustration ??
    theme.brandMainLogoSrc
  )
}

function participantPanelIcon(event: ParticipantPanelEvent): { src: string; alt: string } {
  if (event.kind === 'bug_bounty') {
    const programId = event.id.replace('bug-bounty-', '')
    return {
      src: bugBountyPanelIconSrc(programId),
      alt: event.iconAlt,
    }
  }
  return {
    src: event.iconSrc || PARTICIPANT_PANEL_ICON_FALLBACK,
    alt: event.iconAlt,
  }
}

function getParticipantPanelDayCellStyle(
  inMonth: boolean,
  isSelected: boolean,
  isToday: boolean,
): { backgroundColor: string; color: string; boxShadow?: string } {
  if (!inMonth) {
    return { backgroundColor: 'transparent', color: 'transparent' }
  }
  if (isSelected) {
    return { backgroundColor: '#6553c9', color: '#fdfdfd' }
  }
  if (isToday) {
    return {
      backgroundColor: 'rgba(101, 83, 201, 0.35)',
      color: '#fdfdfd',
      boxShadow: 'inset 0 0 0 1.5px #7863f6',
    }
  }
  return {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    color: '#ebebeb',
  }
}

function ParticipantSessionCard({
  label,
  event,
  linkable = true,
}: {
  label: string
  event: ParticipantPanelEvent
  linkable?: boolean
}) {
  const icon = participantPanelIcon(event)

  const body = (
    <div className="flex gap-5 sm:gap-[27px] items-start w-full">
      <div className="relative shrink-0 w-[100px] sm:w-[100px] md:w-[155px] h-[150px] sm:h-[167px] overflow-visible">
        <div
          className="absolute pointer-events-none hidden sm:block"
          style={{
            width: '41px',
            height: '43px',
            left: '14px',
            top: '70px',
            background:
              'radial-gradient(50% 50% at 50% 50%, rgba(101, 83, 201, 0.6) 0%, transparent 100%)',
            filter: 'blur(15px)',
          }}
          aria-hidden
        />
        <div
          className="absolute flex items-center justify-center"
          style={{ width: '155px', height: '192px', left: '-38px', top: '-5px' }}
        >
          <Image
            src={icon.src}
            alt={icon.alt}
            width={155}
            height={192}
            className="object-contain w-[100px] sm:w-[130px] md:w-[155px] h-auto max-h-[192px]"
          />
        </div>
      </div>

      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex flex-col gap-[10px]">
          <p
            className="text-[14px] sm:text-[18px] font-medium leading-7 tracking-[-0.288px] uppercase m-0"
            style={{ color: '#6f6f7c' }}
          >
            {label}
          </p>
          <div className="flex flex-col gap-3">
            <h3
              className={`${interTight.className} text-[20px] sm:text-[24px] md:text-[28px] font-medium leading-8 tracking-[-0.432px] text-white m-0`}
            >
              {event.title}
            </h3>
            {event.subtitle ? (
              <p
                className="text-[15px] sm:text-[18px] font-medium leading-6 tracking-[-0.216px] m-0"
                style={{ color: 'rgba(255, 255, 255, 0.56)' }}
              >
                {event.subtitle}
              </p>
            ) : null}
            {event.deadlines[0] ? (
              <p
                className={`${interTight.className} text-[15px] sm:text-[18px] font-medium leading-6 tracking-[-0.216px] m-0`}
                style={{ color: 'rgba(255, 255, 255, 0.72)' }}
              >
                {formatParticipantEventDeadline(event.deadlines[0])}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )

  if (!linkable) return body

  return (
    <Link href={event.href} className="block no-underline group w-full">
      <div className="transition-opacity group-hover:opacity-95">{body}</div>
    </Link>
  )
}

function parsePanelEventEnd(value: string | null | undefined): Date | null {
  if (!value) return null
  const d = parseCompetitionDate(value)
  return Number.isNaN(d.getTime()) ? null : d
}

function parsePanelEventStart(value: string | null | undefined): Date | null {
  if (!value) return null
  const d = parseCompetitionStartDate(value)
  return Number.isNaN(d.getTime()) ? null : d
}

interface UserCourse {
  id: string
  title: string
  subtitle: string
  progress: number
  imageUrl: string
  courseSlug?: string
  lastLessonId?: string | null
}

type CompetitionTabType = 'competitions' | 'bug_bounty' | 'credentials'

/** Временно скрыть блок «Career» on the profile (ПК и мобилка) */
const PROFILE_CAREER_BLOCK_ENABLED = false

/** Сегментированный переключатель профиля (Figma 2314:10031) */
const PROFILE_SEGMENTED_CONTROL_CLASS =
  'w-full max-w-[1130px] flex flex-shrink-0 rounded-lg overflow-hidden'
const PROFILE_SEGMENTED_CONTROL_STYLE = {
  backgroundColor: '#151519',
  height: 56,
  padding: 4,
  boxSizing: 'border-box' as const,
}
const PROFILE_SEGMENTED_TAB_CLASS =
  'flex-1 min-w-0 flex items-center justify-center px-5 rounded-[6px] transition-colors'
const PROFILE_SEGMENTED_TAB_STYLE = {
  height: 48,
  border: 'none',
  cursor: 'pointer',
  background: 'transparent',
} as const
const PROFILE_SEGMENTED_TAB_LABEL_CLASS =
  'text-[16px] font-medium leading-6 tracking-[-0.08px] truncate'
const profileSegmentedTabLabelStyle = { fontFamily: 'Inter, sans-serif' } as const

const PROFILE_COMPETITION_CARD_BG = '/competitions/profile-competition-card-bg.png'
/** Широкий фон с домино — теперь используется на карточке StrategyLab */
const PROFILE_BUG_BOUNTY_CARD_BG = '/assets/bugbounty-images/core-platform-profile-card-bg.png'
/** Фон карточки CorePlatform на ПК (лупа) — Figma Workspace node 2182:60768 */
const CORE_PLATFORM_DESKTOP_CARD_BG = '/assets/bugbounty-images/core-platform-magnifier-card-bg.png'
const PROFILE_GLOW_LEFT = '/competitions/profile-glow-left.png'
const PROFILE_GLOW_RIGHT = '/competitions/profile-glow-right.png'
/** Мок карточки соревнования of Figma (Workspace, node 2182:44692) */
const MOCK_PROFILE_COMPETITION: UserCompetition = {
  id: 'mock-profile-diary-trader',
  title: 'Trading on Trader Diary instrument',
  subtitle: 'AI tool for successful trading',
  progress: 75,
  status: 'in_progress',
  imageUrl: '',
  competitionSlug: 'finam-algotrading',
}

const BUG_BOUNTY_COVER_SRC: Record<string, string> = {
  'core-platform': '/assets/bugbounty-images/core-platformcard-bugbounty.png',
  'strategy-lab': '/assets/bugbounty-images/strategy-lab-bugbounty.png',
}

/** Картинки карточек багбаунти на мобилке (vertical, для профиля). */
const BUG_BOUNTY_PROFILE_MOBILE_BG: Record<string, string> = {
  'core-platform': '/competitions/core-platformmobile.png',
  'strategy-lab': '/competitions/strategy-labmobile.png',
}

/** Тексты карточки на профиле — Figma node 2182:60811 */
const BUG_BOUNTY_PROFILE_CARD_OVERRIDES: Record<
  string,
  { title: string; subtitle: string }
> = {
  'core-platform': {
    title: 'Find bugs on HackPlatform X',
    subtitle: 'AI tool for successful trading',
  },
  'strategy-lab': {
    title: 'Find bugs on StrategyLab',
    subtitle: 'Platform for algorithmic strategies with AI support',
  },
}

const MOCK_PROFILE_BUG_BOUNTY: BugBountyCatalogCard = {
  id: 'core-platform',
  title: 'CorePlatform',
  heroTitle: 'Find bugs on HackPlatform X',
  subtitle: 'AI tool for successful trading',
  category: 'Platform Security',
  reward: 'up to $5,000',
  maxSeverity: 'Critical',
  participantsCount: 0,
  seasonEndsAt: null,
  seasonStartsAt: null,
  seasonName: null,
  seasonStatus: 'active',
  status: 'active',
}

type TeamRole = 'leader' | 'editor' | 'developer' | 'mentor'
type TeamMemberStatus = 'online' | 'meeting' | 'offline'
type TeamTabType = 'members' | 'invitations'

type BugBountyProductStat = {
  reportsSent: number
  reportsAccepted: number
  isParticipant: boolean
}

interface NotificationSettings {
  promotionalEmails: boolean
  socialUpdates: boolean
  securityAlerts: boolean
  projectActivity: boolean
}


interface SecuritySettings {
  passwordEnabled: boolean
  passwordLastChanged: string | null
}

interface TeamMember {
  id: string
  name: string
  email: string
  avatar?: string | null
  role: TeamRole
  status: TeamMemberStatus
  lastActivity: string
}

interface TeamInvitation {
  id: string
  email: string
  role: TeamRole
  invitedAt: string
  status: 'pending' | 'accepted' | 'declined'
}

interface CompetitionTeam {
  competitionId: string
  competitionTitle: string
  members: TeamMember[]
  invitations: TeamInvitation[]
}

interface VisibilitySettings {
  bio?: boolean
  career?: boolean
  badges?: boolean
  friends?: boolean
  groups?: boolean
  competitions?: boolean
  stats?: boolean
  solutions?: boolean
  courses?: boolean
}

interface UserProfile {
  id: string
  name: string | null
  username?: string | null
  email: string
  phone?: string | null
  avatar?: string | null
  position?: string | null
  company?: string | null
  city?: string | null
  bio?: string | null
  career?: string | null
  createdAt: string
  lastSeenAt?: string
  karma?: number
  isVerified?: boolean
  isPhoneVerified?: boolean
  hasPassword?: boolean
  visibilitySettings?: VisibilitySettings
  collaborationProfile?: CollaborationProfile | null
}

type TabType = 'profile' | 'stats' | 'settings'

interface AuthenticatedDashboardProps {
  targetUsername?: string
}

export function AuthenticatedDashboard({ targetUsername }: AuthenticatedDashboardProps = {}) {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const isViewingOtherProfile = !!targetUsername
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('profile')
  const collaborationFormRef = useRef<HTMLDivElement>(null)
  const pendingCollaborationScrollRef = useRef(false)
  const [friends, setFriends] = useState<Array<{ id: string; name: string; username?: string; avatar?: string | null }>>([])
  const [isLoadingFriends, setIsLoadingFriends] = useState(true)
  const [followers, setFollowers] = useState<Array<{ id: string; name: string }>>([])
  const [mentors, setMentors] = useState<Array<{ id: string; name: string }>>([])
  const [groups, setGroups] = useState<Array<{ id: string; name: string }>>([])
  
  const [isEditingBio, setIsEditingBio] = useState(false)
  const [editingBio, setEditingBio] = useState('')
  const [isSavingBio, setIsSavingBio] = useState(false)

  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false)
  const [privacySetting, setPrivacySetting] = useState<'public' | 'friends' | 'private'>('public')
  const [isPrivacyDropdownOpen, setIsPrivacyDropdownOpen] = useState(false)
  const [activeSettingsTab, setActiveSettingsTab] = useState<'account' | 'notifications' | 'security'>('account')
  
  // Модалка смены пароля
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [passwordChangeStep, setPasswordChangeStep] = useState<PasswordChangeStep>('credentials')
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [passwordEmailCode, setPasswordEmailCode] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [isSavingPassword, setIsSavingPassword] = useState(false)
  const [showOldPassword, setShowOldPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Settings уведомлений
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('notificationSettings')
      if (saved) return JSON.parse(saved) as NotificationSettings
    }
    return {
      promotionalEmails: false,
      socialUpdates: false,
      securityAlerts: false,
      projectActivity: false,
    }
  })
  
  // Security (yesты смены пароля — in localStorage по userId, см. security-settings-storage)
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    passwordEnabled: false,
    passwordLastChanged: null,
  })

  /** В БД есть passwordHash — для поля «текущий пароль» in the modal. */
  const hasPasswordInDb = profile?.hasPassword ?? securitySettings.passwordEnabled
  
  // Состояния для inline редактирования in the modal
  const [editingField, setEditingField] = useState<'name' | 'username' | 'email' | null>(null)
  const [editingValue, setEditingValue] = useState('')
  const [isSavingField, setIsSavingField] = useState(false)
  
  const [isEditingCareer, setIsEditingCareer] = useState(false)
  const [editingCareer, setEditingCareer] = useState('')
  const [isSavingCareer, setIsSavingCareer] = useState(false)
  
  const [userCompetitions, setUserCompetitions] = useState<UserCompetition[]>([])
  const [competitionTab, setCompetitionTab] = useState<CompetitionTabType>('competitions')
  const [isLoadingCompetitions, setIsLoadingCompetitions] = useState(true)
  const [competitionCredentials, setCompetitionCredentials] = useState<
    Record<string, { credential: UserCompetitionCredential | null; status: string; competitionTitle?: string }>
  >({})
  const [isLoadingCredentials, setIsLoadingCredentials] = useState(false)
  const [copiedCredField, setCopiedCredField] = useState<string | null>(null)
  
  const [userCourses, setUserCourses] = useState<UserCourse[]>([])
  const [isLoadingCourses, setIsLoadingCourses] = useState(true)
  const [bugBountyPrograms, setBugBountyPrograms] = useState<BugBountyCatalogCard[]>([])
  const [isLoadingBugBounty, setIsLoadingBugBounty] = useState(true)
  const [bbStats, setBbStats] = useState<{ reportsSent: number; reportsAccepted: number; isParticipant: boolean }>({ reportsSent: 0, reportsAccepted: 0, isParticipant: false })
  const [bbProductStats, setBbProductStats] = useState<Record<string, BugBountyProductStat>>({})

  const openFeedbackEmail = () => {
    window.location.href = `mailto:${FEEDBACK_EMAIL}`
  }

  /** Мини-календарь in the block «Participant dashboard» */
  const [participantPanelMonth, setParticipantPanelMonth] = useState(() => startOfMonth(new Date()))
  const [participantPanelSelected, setParticipantPanelSelected] = useState(() => startOfDay(new Date()))
  const [participantPanelToday, setParticipantPanelToday] = useState(() => startOfDay(new Date()))
  const participantPanelCalendarSyncedRef = useRef(false)
  const [mobileEventsPanelOpen, setMobileEventsPanelOpen] = useState(false)
  const [desktopEventsPanelOpen, setDesktopEventsPanelOpen] = useState(false)

  const profileCompetitionsToShow = useMemo(() => {
    return userCompetitions
  }, [userCompetitions])

  const profileBugBountyProgramsToShow = useMemo(() => {
    return bugBountyPrograms.filter((p) => {
      const stat = bbProductStats[p.id]
      return Boolean(stat?.isParticipant)
    })
  }, [bugBountyPrograms, bbProductStats])

  const emptyProfileStats = useMemo(() => buildProfileStatsFromCompetitions([]), [])
  const [profileStats, setProfileStats] = useState<{
    rowPrimary: ProfileStatItem[]
    rowLeaderboard: ProfileStatItem[]
  }>(() => emptyProfileStats)
  const [isLoadingProfileStats, setIsLoadingProfileStats] = useState(true)

  const profileActivityEmptyClass =
    'hidden md:flex w-full flex-col items-center justify-center gap-6 py-16 sm:py-20'

  const profileActivityLoadingClass = 'flex w-full items-center justify-center py-16 sm:py-20'

  const participantPanelMonthTitle = useMemo(() => {
    const s = format(participantPanelMonth, 'LLLL yyyy', { locale: ru })
    return s.charAt(0).toUpperCase() + s.slice(1)
  }, [participantPanelMonth])

  const participantPanelGridDays = useMemo(() => {
    const ms = startOfMonth(participantPanelMonth)
    const start = startOfWeek(ms, { weekStartsOn: 1 })
    return eachDayOfInterval({
      start,
      end: new Date(start.getTime() + 41 * 24 * 60 * 60 * 1000),
    })
  }, [participantPanelMonth])

  const participantPanelEvents = useMemo((): ParticipantPanelEvent[] => {
    const events: ParticipantPanelEvent[] = []

    for (const comp of userCompetitions) {
      const start = parsePanelEventStart(comp.startDate)
      const end = parsePanelEventEnd(comp.endDate)
      if (!start || !end) continue
      events.push({
        id: `competition-${comp.id}`,
        title: comp.title,
        subtitle: comp.subtitle,
        kind: 'competition',
        start,
        end,
        href: `/competitions/${comp.competitionSlug ?? comp.id}`,
        iconSrc: comp.iconUrl || PARTICIPANT_PANEL_ICON_FALLBACK,
        iconAlt: comp.title,
        cardImageSrc: comp.profileDesktopImageUrl || comp.imageUrl || undefined,
        imageAdjustments: comp.imageAdjustments,
        deadlines: [startOfDay(end)],
      })
    }

    for (const program of profileBugBountyProgramsToShow) {
      const start =
        parsePanelEventStart(program.seasonStartsAt) ?? startOfDay(new Date())
      const seasonEnd = parsePanelEventEnd(program.seasonEndsAt)
      const end = seasonEnd ?? addDays(startOfDay(new Date()), 90)
      const deadlines: Date[] = []
      if (seasonEnd) deadlines.push(startOfDay(seasonEnd))

      events.push({
        id: `bug-bounty-${program.id}`,
        title: program.title,
        subtitle: bugBountyPanelSubtitle(program),
        kind: 'bug_bounty',
        start,
        end,
        href: `/bugbounty/${program.id}`,
        iconSrc: bugBountyPanelIconSrc(program.id),
        iconAlt: program.title,
        deadlines,
      })
    }

    return events
  }, [userCompetitions, profileBugBountyProgramsToShow])

  const participantUpcomingEvents = useMemo(() => {
    const today = startOfDay(new Date())
    return participantPanelEvents
      .filter((e) => startOfDay(e.end).getTime() >= today.getTime())
      .sort((a, b) => {
        const byEnd = a.end.getTime() - b.end.getTime()
        if (byEnd !== 0) return byEnd
        return a.start.getTime() - b.start.getTime()
      })
  }, [participantPanelEvents])

  const participantPanelDayCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const event of participantPanelEvents) {
      for (const deadline of event.deadlines) {
        const key = format(deadline, 'yyyy-MM-dd')
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
    }
    return counts
  }, [participantPanelEvents])

  const nearestParticipantSession = participantUpcomingEvents[0] ?? null
  const nextParticipantSession = participantUpcomingEvents[1] ?? null

  const selectedDayParticipantEvents = useMemo(
    () => participantEventsOnDay(participantPanelEvents, participantPanelSelected),
    [participantPanelEvents, participantPanelSelected],
  )

  const hasProfileCompetitions = profileCompetitionsToShow.length > 0
  const hasProfileBugBountyPrograms = profileBugBountyProgramsToShow.length > 0
  const isProfileActivityReady = !isLoadingCompetitions && !isLoadingBugBounty
  const hideMobileProfileActivityBlock =
    isProfileActivityReady && !hasProfileCompetitions && !hasProfileBugBountyPrograms
  const showMobileCompetitionTabSwitcher =
    hasProfileCompetitions && hasProfileBugBountyPrograms
  const hideMobileParticipantPanelBlock =
    isProfileActivityReady && participantPanelEvents.length === 0
  /** Во вкладках «Statistics» и «Settings» не дублируем блоки профиля (соревнования, панель, рейтинг). */
  const hideProfileExtrasOutsideProfileTab =
    !isViewingOtherProfile && activeTab !== 'profile'

  useEffect(() => {
    if (!isProfileActivityReady) return
    if (!hasProfileCompetitions && hasProfileBugBountyPrograms) {
      setCompetitionTab('bug_bounty')
    } else if (hasProfileCompetitions) {
      setCompetitionTab('competitions')
    }
  }, [isProfileActivityReady, hasProfileCompetitions, hasProfileBugBountyPrograms])

  useEffect(() => {
    const syncClientToday = () => {
      const now = startOfDay(new Date())
      setParticipantPanelToday(now)
      if (!participantPanelCalendarSyncedRef.current) {
        participantPanelCalendarSyncedRef.current = true
        setParticipantPanelMonth(startOfMonth(now))
        setParticipantPanelSelected(now)
      }
      return now
    }

    syncClientToday()
    const interval = setInterval(() => {
      const now = startOfDay(new Date())
      setParticipantPanelToday((prev) => (isSameDay(prev, now) ? prev : now))
    }, 60_000)
    return () => clearInterval(interval)
  }, [])

  const [teamTab, setTeamTab] = useState<TeamTabType>('members')
  const [userTeams, setUserTeams] = useState<CompetitionTeam[]>([])
  const [isLoadingTeams, setIsLoadingTeams] = useState(true)
  const [selectedTeamIndex, setSelectedTeamIndex] = useState(0)
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set())
  const [teamSearchQuery, setTeamSearchQuery] = useState('')

  // Settings states
  const [settingsEmail, setSettingsEmail] = useState('')
  const [settingsPhone, setSettingsPhone] = useState('')
  const [isSavingEmail, setIsSavingEmail] = useState(false)
  const [isSendingCode, setIsSendingCode] = useState(false)
  const [isRequestingVerification, setIsRequestingVerification] = useState(false)
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(null)

  const openPasswordChangeModal = () => {
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordEmailCode('')
    setPasswordError('')
    setPasswordChangeStep(
      PASSWORD_CHANGE_REQUIRES_EMAIL_CODE && hasPasswordInDb ? 'email-code' : 'credentials',
    )
    setShowOldPassword(false)
    setShowNewPassword(false)
    setShowConfirmPassword(false)
    setIsPasswordModalOpen(true)
  }

  const closePasswordChangeModal = () => {
    setIsPasswordModalOpen(false)
    setPasswordChangeStep('credentials')
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordEmailCode('')
    setPasswordError('')
    setShowOldPassword(false)
    setShowNewPassword(false)
    setShowConfirmPassword(false)
  }

  const handleDeactivateAccount = async () => {
    setDeleteAccountError(null)
    setIsDeletingAccount(true)
    try {
      const response = await fetch('/api/profile', {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      const data = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) {
        setDeleteAccountError(
          data.error ||
            (response.status === 404
              ? 'Profile not found. Refresh the page and try again.'
              : 'Failed to deactivate account'),
        )
        return
      }
      setShowDeleteConfirm(false)
      const { signOut } = await import('next-auth/react')
      await signOut({ callbackUrl: '/', redirect: false })
      window.location.href = '/'
    } catch (e) {
      console.error(e)
      setDeleteAccountError('Network error. Check your connection and try again.')
    } finally {
      setIsDeletingAccount(false)
    }
  }

  const submitPasswordChange = async () => {
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }
    if (passwordChangeStep === 'credentials') {
      if (!passwordForm.currentPassword) {
        setPasswordError('Enter current password')
        return
      }
      if (passwordForm.currentPassword === passwordForm.newPassword) {
        setPasswordError('New password must differ from current password')
        return
      }
    }
    if (PASSWORD_CHANGE_REQUIRES_EMAIL_CODE && passwordEmailCode.length !== 6) {
      setPasswordError('Enter the 6-digit code from the email')
      return
    }

    setIsSavingPassword(true)
    setPasswordError('')

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword:
            passwordChangeStep === 'credentials' ? passwordForm.currentPassword : undefined,
          newPassword: passwordForm.newPassword,
          verificationCode: PASSWORD_CHANGE_REQUIRES_EMAIL_CODE ? passwordEmailCode : undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setPasswordError(data.error || 'Error changing password')
        setIsSavingPassword(false)
        return
      }

      const passwordChangedAt = new Date().toISOString()
      const nextSecurity = {
        passwordEnabled: true,
        passwordLastChanged: passwordChangedAt,
      }
      setSecuritySettings(nextSecurity)
      if (profile?.id) {
        saveStoredSecuritySettings(profile.id, nextSecurity)
      }
      setProfile((prev) => (prev ? { ...prev, hasPassword: true } : prev))
      closePasswordChangeModal()
      setIsSavingPassword(false)
    } catch {
      setPasswordError('Error changing password')
      setIsSavingPassword(false)
    }
  }

  const isAdmin = (session?.user as any)?.role === 'ADMIN'
  const isPartner = (session?.user as any)?.role === 'PARTNER'
  const isMentor = (session?.user as any)?.role === 'MENTOR'
  const isJudge = (session?.user as any)?.role === 'JUDGE'

  // Открыть модалку настроек если есть параметр openSettings
  useEffect(() => {
    const openSettings = searchParams?.get('openSettings')
    if (openSettings === 'true') {
      setActiveSettingsTab('account')
      setIsEditProfileModalOpen(true)
      // Убираем параметр of URL
      router.replace('/profile', { scroll: false })
    }
  }, [searchParams, router])

  // На mobile своего профиля вкладки «Statistics» no — Saрасываем на «Profile»
  useEffect(() => {
    if (isViewingOtherProfile || activeTab !== 'stats') return
    const mq = window.matchMedia('(max-width: 767px)')
    const apply = () => {
      if (mq.matches) setActiveTab('profile')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [activeTab, isViewingOtherProfile])

  useEffect(() => {
    if (activeTab !== 'profile' || !pendingCollaborationScrollRef.current) return

    pendingCollaborationScrollRef.current = false
    collaborationFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [activeTab])

  // Сохранять настройки уведомлений при изменении
  useEffect(() => {
    localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings))
  }, [notificationSettings])

  // Сохранять настройки безопасности только для текущего пользователя
  useEffect(() => {
    if (!profile?.id) return
    saveStoredSecuritySettings(profile.id, securitySettings)
  }, [profile?.id, securitySettings])

  useEffect(() => {
    clearLegacySecuritySettingsStorage()
  }, [])

  useEffect(() => {
    if (status === 'loading') return
    
    const loadProfile = async () => {
      try {
        setProfileError(null)
        const url = targetUsername 
          ? `/api/profile?username=${encodeURIComponent(targetUsername)}`
          : '/api/profile'
        const response = await fetch(url, { cache: 'no-store' })
        if (response.ok) {
          const data = await response.json()
          setProfile(data)
          const stored = loadStoredSecuritySettings(data.id, data.email)
          setSecuritySettings({
            passwordEnabled: Boolean(data.hasPassword),
            passwordLastChanged: stored.passwordLastChanged,
          })
          if (!targetUsername) {
            setSettingsEmail(data.email || '')
            setSettingsPhone(data.phone || '')
          }
        } else if (response.status === 404) {
          setProfileError('User not found')
        } else {
          setProfileError('Error loading profile')
        }
      } catch (error) {
        console.error('Error loading profile:', error)
        setProfileError('Error loading profile')
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [status, targetUsername])

  useEffect(() => {
    if (status === 'loading' || !profile) return
    
    const loadFriends = async () => {
      try {
        const url = isViewingOtherProfile && profile.id
          ? `/api/profile/friends?userId=${encodeURIComponent(profile.id)}`
          : '/api/profile/friends'
        const response = await fetch(url)
        if (response.ok) {
          const data = await response.json()
          setFriends(data.friends || [])
        }
      } catch (error) {
        console.error('Error loading friends:', error)
      } finally {
        setIsLoadingFriends(false)
      }
    }

    loadFriends()
  }, [status, profile, isViewingOtherProfile])

  useEffect(() => {
    if (status === 'loading' || !profile) return
    
    const loadCompetitions = async () => {
      try {
        const url = isViewingOtherProfile && profile.id
          ? `/api/profile/competitions?userId=${encodeURIComponent(profile.id)}`
          : '/api/profile/competitions'
        const response = await fetch(url, { cache: 'no-store' })
        if (response.ok) {
          const data = await response.json()
          setUserCompetitions(data || [])
        }
      } catch (error) {
        console.error('Error loading competitions:', error)
      } finally {
        setIsLoadingCompetitions(false)
      }
    }

    loadCompetitions()
  }, [status, profile, isViewingOtherProfile])

  useEffect(() => {
    if (status === 'loading' || !profile || isViewingOtherProfile) return
    if (userCompetitions.length === 0) return
    const loadCredentials = async () => {
      setIsLoadingCredentials(true)
      const results: Record<string, { credential: UserCompetitionCredential | null; status: string; competitionTitle?: string }> = {}
      await Promise.all(userCompetitions.map(async (comp) => {
        try {
          const res = await fetch(`/api/competitions/${comp.competitionSlug || comp.id}/credentials`, { cache: 'no-store' })
          if (res.ok) { const data = await res.json(); if (data.status !== 'none') results[comp.id] = { ...data, competitionTitle: comp.title } }
        } catch { /* ignore */ }
      }))
      setCompetitionCredentials(results)
      setIsLoadingCredentials(false)
    }
    void loadCredentials()
  }, [status, profile, isViewingOtherProfile, userCompetitions])

  useEffect(() => {
    if (status === 'loading' || !profile) return

    const loadProfileStats = async () => {
      try {
        setIsLoadingProfileStats(true)
        const url = isViewingOtherProfile && profile.id
          ? `/api/profile/stats?userId=${encodeURIComponent(profile.id)}`
          : '/api/profile/stats'
        const response = await fetch(url, { cache: 'no-store' })
        if (response.ok) {
          const data = await response.json()
          setProfileStats({
            rowPrimary: data.rowPrimary ?? emptyProfileStats.rowPrimary,
            rowLeaderboard: data.rowLeaderboard ?? emptyProfileStats.rowLeaderboard,
          })
        }
      } catch (error) {
        console.error('Error loading profile stats:', error)
      } finally {
        setIsLoadingProfileStats(false)
      }
    }

    loadProfileStats()

    const onFocus = () => {
      void loadProfileStats()
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [status, profile, isViewingOtherProfile])

  useEffect(() => {
    if (status === 'loading' || !profile) return
    
    const loadCourses = async () => {
      try {
        const url = isViewingOtherProfile && profile.id
          ? `/api/profile/courses?userId=${encodeURIComponent(profile.id)}`
          : '/api/profile/courses'
        const response = await fetch(url)
        if (response.ok) {
          const data = await response.json()
          setUserCourses(data || [])
        }
      } catch (error) {
        console.error('Error loading courses:', error)
      } finally {
        setIsLoadingCourses(false)
      }
    }

    loadCourses()
  }, [status, profile, isViewingOtherProfile])

  useEffect(() => {
    const loadBugBountyPrograms = async () => {
      try {
        const response = await fetch('/api/bug-bounty/catalog')
        if (response.ok) {
          const data = (await response.json()) as { cards: BugBountyCatalogCard[] }
          setBugBountyPrograms(data.cards ?? [])
        }
      } catch (error) {
        console.error('Error loading bug bounty programs:', error)
      } finally {
        setIsLoadingBugBounty(false)
      }
    }

    loadBugBountyPrograms()

    const loadBbStats = async () => {
      try {
        const res = await fetch('/api/bug-bounty/profile-stats')
        if (res.ok) {
          const data = (await res.json()) as {
            reportsSent?: number
            reportsAccepted?: number
            isParticipant?: boolean
            productStats?: Record<string, BugBountyProductStat>
          }
          setBbStats({
            reportsSent: data.reportsSent ?? 0,
            reportsAccepted: data.reportsAccepted ?? 0,
            isParticipant: !!data.isParticipant,
          })
          setBbProductStats(data.productStats ?? {})
        }
      } catch {}
    }
    loadBbStats()
  }, [])

  useEffect(() => {
    if (status === 'loading' || !profile) return
    
    const loadTeams = async () => {
      try {
        const url = isViewingOtherProfile && profile.id
          ? `/api/profile/teams?userId=${encodeURIComponent(profile.id)}`
          : '/api/profile/teams'
        const response = await fetch(url)
        if (response.ok) {
          const data = await response.json()
          setUserTeams(data || [])
        }
      } catch (error) {
        console.error('Error loading teams:', error)
      } finally {
        setIsLoadingTeams(false)
      }
    }

    loadTeams()
  }, [status, profile, isViewingOtherProfile])

  // Синхронизируем аватар профиля с сессией (для хедера). Страж по ref не даёт
  // зациклить update(): для одного значения аватара пушим to the session лишь однажды,
  // даже если сессия по какой-то причине не отразит новое image.
  const syncedAvatarRef = useRef<string | null>(null)
  useEffect(() => {
    if (isViewingOtherProfile || !profile?.avatar || !session?.user) return
    const sessionImage = (session.user as { image?: string | null }).image
    if (sessionImage === profile.avatar) return
    if (syncedAvatarRef.current === profile.avatar) return
    syncedAvatarRef.current = profile.avatar
    void update({ user: { ...session.user, image: profile.avatar } })
  }, [profile?.avatar, isViewingOtherProfile, session?.user, update])

  const handleSaveBio = async () => {
    setIsSavingBio(true)
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio: editingBio.trim() || null }),
      })
      if (response.ok) {
        const updatedProfile = await response.json()
        setProfile(updatedProfile)
        setIsEditingBio(false)
      }
    } catch (error) {
      console.error('Error saving bio:', error)
    } finally {
      setIsSavingBio(false)
    }
  }

  const handleSaveCareer = async () => {
    setIsSavingCareer(true)
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ career: editingCareer.trim() || null }),
      })
      if (response.ok) {
        const updatedProfile = await response.json()
        setProfile(updatedProfile)
        setIsEditingCareer(false)
      }
    } catch (error) {
      console.error('Error saving career:', error)
    } finally {
      setIsSavingCareer(false)
    }
  }

  const handleSaveProfile = async (data: { name?: string | null; username?: string | null; avatar?: string | null; position?: string | null; company?: string | null; city?: string | null }, closeModal = false) => {
    try {
      const { avatar, ...profileData } = data

      if (profileData.username?.trim()) {
        const usernameProfanity = getProfanityRejectionReason(profileData.username, 'username')
        if (usernameProfanity) throw new Error(usernameProfanity)
      }
      if (profileData.name?.trim()) {
        const nameProfanity = getProfanityRejectionReason(profileData.name, 'name')
        if (nameProfanity) throw new Error(nameProfanity)
      }
      
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error saving')
      }

      const updatedProfile = await response.json()
      
      if (avatar !== undefined) {
        updatedProfile.avatar = avatar
      }
      
      setProfile(updatedProfile)
      emitProfileUpdated({
        name: updatedProfile.name,
        username: updatedProfile.username,
        ...(avatar !== undefined ? { avatar } : {}),
      })
      
      if (closeModal) {
        setIsEditProfileModalOpen(false)
        update()
      }
    } catch (error: any) {
      throw error
    }
  }

  const handleToggleVisibility = async (field: 'bio' | 'career' | 'badges') => {
    if (!profile) return
    
    const currentSettings = profile.visibilitySettings || {}
    const newSettings = {
      ...currentSettings,
      [field]: !currentSettings[field],
    }
    
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visibilitySettings: newSettings }),
      })
      if (response.ok) {
        const updatedProfile = await response.json()
        setProfile(updatedProfile)
      }
    } catch (error) {
      console.error('Error updating visibility:', error)
    }
  }

  const handleScrollToCollaborationForm = () => {
    if (isViewingOtherProfile) return

    pendingCollaborationScrollRef.current = true
    setActiveTab('profile')

    if (activeTab === 'profile') {
      pendingCollaborationScrollRef.current = false
      collaborationFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24" style={{ backgroundColor: '#000' }}>
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    )
  }

  if (profileError || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24" style={{ backgroundColor: '#000' }}>
        <div className="text-center">
          <UserX className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
          <h2 className="text-xl font-semibold mb-2" style={{ color: '#FFF' }}>
            {profileError || 'User not found'}
          </h2>
          <p className="mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
            The user may have changed their name or deleted their account
          </p>
          <button 
            onClick={() => router.back()} 
            className="px-4 py-2 rounded-lg transition-opacity hover:opacity-80"
            style={{ backgroundColor: '#151519', color: '#FFF' }}
          >
            Go back
          </button>
        </div>
      </div>
    )
  }

  const visibilitySettings = profile.visibilitySettings || { bio: true, career: false }
  // Свой профиль: пользователь на странице — always «Online»; чужой — по lastSeenAt (< 5 мин)
  const profileShowsOnline = !isViewingOtherProfile || isUserOnline(profile.lastSeenAt)
  const profileDisplayName = getProfileDisplayName(profile)

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: '#000' }}>
      {/* Ambient glow: #2F3F8E — слегка приглушен самый верх (маска), низ без изменений */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, transparent 3%, rgba(0,0,0,0.45) 8%, black 14%)',
          maskImage: 'linear-gradient(to bottom, transparent 0%, transparent 3%, rgba(0,0,0,0.45) 8%, black 14%)',
        }}
      >
        <div
          className="absolute hidden sm:block"
          style={{
            width: 'min(1280px, 94vw)',
            height: '920px',
            left: '50%',
            top: '16%',
            transform: 'translate(-50%, -40%)',
            background:
              'radial-gradient(ellipse 74% 178% at 50% 22%, rgba(47, 63, 142, 0.09) 0%, rgba(47, 63, 142, 0.09) 52%, rgba(47, 63, 142, 0.045) 68%, rgba(47, 63, 142, 0.02) 78%, transparent 90%)',
            filter: 'blur(72px)',
          }}
        />
        <div
          className="absolute hidden sm:block"
          style={{
            width: 'min(960px, 82vw)',
            height: '720px',
            left: '50%',
            top: '20%',
            transform: 'translate(-50%, -41%)',
            background:
              'radial-gradient(ellipse 78% 172% at 50% 20%, rgba(47, 63, 142, 0.075) 0%, rgba(47, 63, 142, 0.075) 50%, rgba(47, 63, 142, 0.038) 66%, transparent 86%)',
            filter: 'blur(62px)',
          }}
        />
      </div>

      <div className="relative z-10 flex w-full max-w-full flex-col items-center gap-3 sm:gap-5 pb-8 sm:pb-20 pt-24 sm:pt-28 md:pt-32 px-3 sm:px-4">
      {/* Back button - only for viewing other profiles */}
      {isViewingOtherProfile && (
        <div className="w-full max-w-[1130px] mb-2">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6"/>
            </svg>
            <span className="text-sm">Go back</span>
          </button>
        </div>
      )}

      {/* Profile Header Card — mobile (Figma 3382:17618) */}
      <div
        className="md:hidden w-full max-w-[1130px] rounded-lg p-[20px] flex flex-col gap-[20px] relative overflow-hidden"
        style={{ backgroundColor: '#151519' }}
        data-node-id="3382:17618"
      >
        {/* Background glow (Figma 3382:17619) */}
        <div className="absolute top-0 left-0 w-full h-[150px] overflow-hidden pointer-events-none">
          <div className="absolute flex h-[405px] items-center justify-center left-[-46px] mix-blend-screen top-[-114px] w-[439px]">
            <div className="flex-none rotate-[47.96deg]">
              <div className="blur-[48px] h-[531px] opacity-50 relative w-[68px]">
                <img alt="" className="absolute inset-0 max-w-none object-cover size-full" src="/profile-card-glow-1.png" />
              </div>
            </div>
          </div>
          <div className="absolute flex h-[385px] items-center justify-center left-[-39px] mix-blend-screen top-[-108px] w-[421px]">
            <div className="flex-none rotate-[47.96deg]">
              <div className="blur-[48px] h-[531px] opacity-50 relative w-[40px]">
                <img alt="" className="absolute inset-0 max-w-none object-cover size-full" src="/profile-card-glow-2.png" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-[14px] items-start w-full relative z-10">
          <div
            className="size-[60px] shrink-0 rounded-lg overflow-hidden"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
          >
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profileDisplayName}
                className="size-full object-cover"
              />
            ) : (
              <div className="size-full flex items-center justify-center">
                <User className="size-8 text-white/60" />
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-center gap-[14px]">
            <h1
              className="m-0 text-[20px] font-medium leading-6 tracking-[-0.28px] text-white"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              {profileDisplayName}
            </h1>
            <p
              className="m-0 text-[12px] font-normal leading-4"
              style={{
                fontFamily: 'Inter, sans-serif',
                color: profileShowsOnline ? '#10b981' : 'rgba(255, 255, 255, 0.72)',
              }}
            >
              {profileShowsOnline ? (
                <span className="inline-flex items-center gap-2">
                  <span className="size-2 shrink-0 rounded-full bg-[#10b981]" />
                  Online
                </span>
              ) : (
                <>
                  Last seen:{' '}
                  {profile.lastSeenAt ? formatRelativeTime(profile.lastSeenAt) : 'just now'}
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Profile Header Card — desktop (md+, без изменений) */}
      <div
        className="hidden md:block w-full max-w-[1130px] rounded-lg p-4 sm:p-6 md:p-10 relative overflow-hidden"
        style={{ backgroundColor: '#151519' }}
      >
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 md:gap-9 items-center sm:items-start relative z-10">
          {/* Avatar */}
          <div
            className="w-[100px] h-[100px] sm:w-[120px] sm:h-[120px] md:w-[150px] md:h-[150px] rounded-lg overflow-hidden flex-shrink-0"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
          >
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profileDisplayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 text-white/60" />
              </div>
            )}
          </div>

          {/* Profile Info */}
          <div className="flex flex-col gap-4 sm:gap-5 md:gap-[26px] flex-1 w-full">
            <div className="flex flex-col gap-2">
              <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-3">
                <h1
                  className={`${interTight.className} text-[20px] sm:text-[24px] md:text-[28px] font-medium leading-tight tracking-[-0.504px] text-white text-center sm:text-left`}
                >
                  {profileDisplayName}
                </h1>
              </div>

              <p
                className="text-[14px] sm:text-[17px] leading-6 tracking-[-0.17px] flex items-center justify-center sm:justify-start gap-2"
                style={{ color: profileShowsOnline ? '#10b981' : 'rgba(255, 255, 255, 0.72)' }}
              >
                {profileShowsOnline ? (
                  <>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: '#10b981' }}
                    />
                    Online
                  </>
                ) : (
                  <>Last seen: {profile.lastSeenAt ? formatRelativeTime(profile.lastSeenAt) : 'just now'}</>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={handleScrollToCollaborationForm}
              className="self-start inline-flex items-center justify-center rounded-lg px-4 py-3 text-[16px] font-medium leading-6 tracking-[-0.128px] text-[#ebebf2]"
              style={{
                backgroundImage: 'linear-gradient(-17.46deg, #FEDA3B 2.67%, #EF5541 32.73%, #801FDB 68.12%, #7E2A89 98.46%)',
              }}
            >
              Partnership with HackPlatform
            </button>
          </div>
        </div>
      </div>

      {/* Segmented Control — mobile: Profile + Settings (Figma 2314:10031) */}
      {!isViewingOtherProfile && (
        <div
          className={`md:hidden ${PROFILE_SEGMENTED_CONTROL_CLASS} mt-5 mb-5`}
          style={PROFILE_SEGMENTED_CONTROL_STYLE}
          data-node-id="2314:10031"
        >
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={PROFILE_SEGMENTED_TAB_CLASS}
            style={{
              ...PROFILE_SEGMENTED_TAB_STYLE,
              background: activeTab === 'profile' ? '#FFFFFF' : 'transparent',
            }}
          >
            <span
              className={`${PROFILE_SEGMENTED_TAB_LABEL_CLASS} ${
                activeTab === 'profile' ? 'text-[#1a1a1f]' : 'text-white'
              }`}
              style={profileSegmentedTabLabelStyle}
            >
              Profile
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={PROFILE_SEGMENTED_TAB_CLASS}
            style={{
              ...PROFILE_SEGMENTED_TAB_STYLE,
              background: activeTab === 'settings' ? '#FFFFFF' : 'transparent',
            }}
          >
            <span
              className={`${PROFILE_SEGMENTED_TAB_LABEL_CLASS} ${
                activeTab === 'settings' ? 'text-[#1a1a1f]' : 'text-white'
              }`}
              style={profileSegmentedTabLabelStyle}
            >
              Settings
            </span>
          </button>
        </div>
      )}

      {/* Segmented Control — desktop (md+): Profile + Statistics + Settings */}
      <div
        className={`w-full max-w-[1130px] h-14 p-1 rounded-lg flex overflow-x-auto mt-5 mb-5 ${
          isViewingOtherProfile ? '' : 'hidden md:flex'
        }`}
        style={{ backgroundColor: '#151519' }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex-1 min-w-[70px] rounded-md flex items-center justify-center transition-colors ${
            activeTab === 'profile' ? 'bg-white' : ''
          }`}
        >
          <span
            className={`text-[16px] font-medium leading-6 tracking-[-0.08px] ${
              activeTab === 'profile' ? 'text-[#1a1a1f]' : 'text-white'
            }`}
          >
            Profile
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`flex-1 min-w-[70px] rounded-md flex items-center justify-center transition-colors ${
            activeTab === 'stats' ? 'bg-white' : ''
          }`}
        >
          <span
            className={`text-[16px] font-medium leading-6 tracking-[-0.08px] ${
              activeTab === 'stats' ? 'text-[#1a1a1f]' : 'text-white'
            }`}
          >
            Statistics
          </span>
        </button>

        {!isViewingOtherProfile && (
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`flex-1 min-w-[70px] rounded-md flex items-center justify-center transition-colors ${
              activeTab === 'settings' ? 'bg-white' : ''
            }`}
          >
            <span
              className={`text-[16px] font-medium leading-6 tracking-[-0.08px] ${
                activeTab === 'settings' ? 'text-[#1a1a1f]' : 'text-white'
              }`}
            >
              Settings
            </span>
          </button>
        )}
      </div>

      {/* Profile Tab - Two separate blocks */}
      {activeTab === 'profile' && (
        <div className="w-full max-w-[1130px] flex flex-col gap-5">
          {!isViewingOtherProfile && profile && (
            <div ref={collaborationFormRef} id="collaboration-form" className="w-full flex flex-col gap-5 scroll-mt-28">
              <CollaborationForm profile={profile} setProfile={setProfile} variant="mobile" />
              <CollaborationForm profile={profile} setProfile={setProfile} variant="desktop" showStatusBar />
            </div>
          )}

          {PROFILE_CAREER_BLOCK_ENABLED && (
          <div 
            className="w-full rounded-lg pt-5 pb-[29px] px-4 sm:px-10 flex flex-col gap-3"
            style={{ backgroundColor: '#151519' }}
          >
            <div className="flex flex-row items-center justify-between">
              <h2 
                className={`${interTight.className} text-[22px] sm:text-[28px] font-medium leading-8 tracking-[-0.504px] text-white`}
              >
                Career
              </h2>
              
              {!isEditingCareer && !isViewingOtherProfile && profile.career && (
                <button 
                  onClick={() => {
                    setEditingCareer(profile.career || '')
                    setIsEditingCareer(true)
                  }}
                  className="text-[14px] sm:text-[16px] leading-6 tracking-[-0.128px] hover:underline"
                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                >
                  Edit
                </button>
              )}
            </div>
            
            {isEditingCareer ? (
              <div className="flex flex-col gap-3">
                <textarea
                  value={editingCareer}
                  onChange={(e) => setEditingCareer(e.target.value)}
                  placeholder="Tell us about your career, education, and work experience..."
                  className="w-full min-h-[100px] p-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm sm:text-base placeholder-white/40 focus:outline-none focus:border-white/30 resize-none"
                />
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <button
                    onClick={handleSaveCareer}
                    disabled={isSavingCareer}
                    className="px-3 sm:px-4 py-2 rounded-lg font-medium text-sm sm:text-base text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                    style={{ background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)' }}
                  >
                    {isSavingCareer ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={() => setIsEditingCareer(false)}
                    disabled={isSavingCareer}
                    className="px-3 sm:px-4 py-2 rounded-lg font-medium text-sm sm:text-base text-white/70 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                {profile.career && (
                  <p 
                    className="text-[15px] sm:text-[17px] leading-6 tracking-[-0.17px]"
                    style={{ color: 'rgba(255, 255, 255, 0.56)' }}
                  >
                    {profile.career}
                  </p>
                )}
                {/* Career Page Button */}
                <Link href={`/career/${profile.username || profile.id}`}>
                  <button
                    className="px-4 py-3 rounded-lg font-medium text-[16px] leading-6 tracking-[-0.128px] transition-opacity hover:opacity-90"
                    style={{ backgroundColor: '#242127', color: '#ebebf2' }}
                  >
                    Career page
                  </button>
                </Link>
              </>
            )}
          </div>
          )}
        </div>
      )}

      {/* Content Card — статистика (на своём профиле только desktop) */}
      {activeTab === 'stats' && (
      <div
        className={`w-full max-w-[1130px] rounded-lg flex flex-col p-0 overflow-hidden ${
          isViewingOtherProfile ? '' : 'hidden md:flex'
        }`}
      >
        {isLoadingProfileStats ? (
          <div className="flex w-full items-center justify-center py-24">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        ) : (
          <ProfileStatsSection
            rowPrimary={profileStats.rowPrimary}
            rowLeaderboard={profileStats.rowLeaderboard}
          />
        )}
      </div>
      )}

      {/* Settings Tab — Figma 1625:21788, SettingsModal 1625:21836 */}
      {activeTab === 'settings' && !isViewingOtherProfile && (
        <div
          className="hidden md:flex w-full max-w-[1130px] rounded-lg overflow-hidden"
          style={{ backgroundColor: '#151519', minHeight: 864 }}
          data-node-id="1625:21836"
        >
          {/* Sidebar — Figma 1625:21837, w-256 */}
          <div
            className="hidden md:flex flex-col shrink-0"
            style={{ width: 256, backgroundColor: 'rgba(255, 255, 255, 0.04)' }}
          >
            <div className="flex flex-col gap-1 px-4 pt-6">
              {([
                { key: 'account' as const, label: 'Account', Icon: User },
                { key: 'notifications' as const, label: 'Notifications', Icon: Bell },
                { key: 'security' as const, label: 'Security', Icon: Shield },
              ])
                .filter(({ key }) => DESKTOP_SETTINGS_SHOW_NOTIFICATIONS || key !== 'notifications')
                .map(({ key, label, Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveSettingsTab(key)}
                  className="flex items-center gap-3 h-11 px-4 rounded-[14px] transition-colors"
                  style={{
                    backgroundColor: activeSettingsTab === key ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <Icon className="w-[18px] h-[18px]" style={{ color: activeSettingsTab === key ? '#FFF' : '#71717a' }} />
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '16px',
                      fontWeight: 500,
                      color: activeSettingsTab === key ? '#FFF' : '#71717a',
                      letterSpacing: '-0.1504px',
                      lineHeight: '20px',
                    }}
                  >
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Мобильные табы */}
          <div className="md:hidden w-full flex flex-col">
            <div className="flex gap-2 p-4 overflow-x-auto">
              {([
                { key: 'account' as const, label: 'Account' },
                { key: 'notifications' as const, label: 'Notifications' },
                { key: 'security' as const, label: 'Security' },
              ]).map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setActiveSettingsTab(key)}
                  className="px-4 py-2 rounded-lg whitespace-nowrap"
                  style={{
                    backgroundColor: activeSettingsTab === key ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    color: activeSettingsTab === key ? '#FFF' : '#71717a',
                    fontSize: '14px',
                    fontWeight: 500,
                    border: 'none',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Контент — Figma 1625:21865, pt-32 px-32 */}
          <div className="flex-1 min-h-0 px-5 pt-6 pb-10 sm:px-8 sm:pt-8 sm:pb-10">
            {activeSettingsTab === 'account' && (
              <div className="w-full max-w-[810px] flex flex-col" data-node-id="1625:21866">
                {/* Заголовок */}
                <h2
                  className="m-0 text-[24px] font-medium leading-[28px] tracking-[-0.384px] text-white"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Account
                </h2>

                {/* Аватар + Name — Figma 1625:21869 */}
                <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-[90px] h-[90px] shrink-0 rounded-[12.857px] overflow-hidden flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                    >
                      {profile?.avatar ? (
                        <img src={profile.avatar} alt={profileDisplayName} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-10 h-10" style={{ color: '#71717a' }} />
                      )}
                    </div>
                    <div className="flex flex-col">
                      <span
                        className="text-[20px] sm:text-[24px] font-medium leading-[24px] tracking-[-0.3125px] text-white"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        {profileDisplayName}
                      </span>
                      <span
                        className="text-[14px] sm:text-[16px] font-normal leading-[20px] tracking-[-0.1504px]"
                        style={{ fontFamily: 'Inter, sans-serif', color: '#71717a' }}
                      >
                        @{profile?.username}
                      </span>
                    </div>
                  </div>
                  <label
                    className="shrink-0 flex items-center justify-center rounded-[8px] px-4 py-[10px] cursor-pointer transition-colors hover:bg-[#2a2a2e]"
                    style={{ backgroundColor: '#242426' }}
                  >
                    <span
                      className="text-[16px] font-medium leading-[20px] tracking-[-0.064px] text-white whitespace-nowrap"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      Change avatar
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        const formData = new FormData()
                        formData.append('avatar', file)
                        try {
                          const response = await fetch('/api/profile/avatar', { method: 'POST', body: formData })
                          if (response.ok) {
                            const data = await response.json()
                            setProfile({ ...profile, avatar: data.avatarUrl })
                            if (update) update({ ...session, user: { ...session?.user, image: data.avatarUrl } })
                          }
                        } catch (error) { console.error('Error uploading avatar:', error) }
                      }}
                    />
                  </label>
                </div>

                {/* Разделитель */}
                <div className="mt-8 w-full h-px" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }} />

                {/* Поля профиля — Figma 1625:21880 */}
                <div className="mt-4 flex flex-col gap-6">
                  {/* Full name */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-1 min-w-0 flex-col gap-2">
                      <span className="text-[16px] font-medium leading-[20px] tracking-[-0.1504px]" style={{ fontFamily: 'Inter, sans-serif', color: '#71717a' }}>Full name</span>
                      <span className="text-[20px] sm:text-[22px] font-normal leading-[24px] tracking-[-0.3125px] text-white truncate" style={{ fontFamily: 'Inter, sans-serif' }}>{profile?.name}</span>
                    </div>
                    <button onClick={() => { setEditingField('name'); setEditingValue(profile?.name || '') }} className="shrink-0 rounded-[8px] px-4 py-[10px] transition-colors hover:bg-[#2a2a2e]" style={{ backgroundColor: '#242426', border: 'none', cursor: 'pointer' }}>
                      <span className="text-[16px] font-medium leading-[20px] tracking-[-0.064px] text-white whitespace-nowrap" style={{ fontFamily: 'Inter, sans-serif' }}>Change</span>
                    </button>
                  </div>
                  {/* Nickname */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-1 min-w-0 flex-col gap-2">
                      <span className="text-[16px] font-medium leading-[20px] tracking-[-0.1504px]" style={{ fontFamily: 'Inter, sans-serif', color: '#71717a' }}>Nickname</span>
                      <span className="text-[20px] sm:text-[22px] font-normal leading-[24px] tracking-[-0.3125px] text-white truncate" style={{ fontFamily: 'Inter, sans-serif' }}>{profile?.username}</span>
                    </div>
                    <button onClick={() => { setEditingField('username'); setEditingValue(profile?.username || '') }} className="shrink-0 rounded-[8px] px-4 py-[10px] transition-colors hover:bg-[#2a2a2e]" style={{ backgroundColor: '#242426', border: 'none', cursor: 'pointer' }}>
                      <span className="text-[16px] font-medium leading-[20px] tracking-[-0.064px] text-white whitespace-nowrap" style={{ fontFamily: 'Inter, sans-serif' }}>Change nickname</span>
                    </button>
                  </div>
                  {/* Email */}
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex flex-1 min-w-0 flex-col gap-2">
                      <span className="text-[16px] font-medium leading-[20px] tracking-[-0.1504px]" style={{ fontFamily: 'Inter, sans-serif', color: '#71717a' }}>Email</span>
                      <span className="text-[20px] sm:text-[22px] font-normal leading-[24px] tracking-[-0.3125px] text-white truncate" style={{ fontFamily: 'Inter, sans-serif' }}>{profile?.email}</span>
                    </div>
                    <button onClick={() => { setEditingField('email'); setEditingValue(profile?.email || '') }} className="shrink-0 w-[44px] h-[30px] rounded-[8px] flex items-center justify-center transition-colors hover:bg-[#4a4a50]" style={{ border: '1px solid #6f6f7c', backgroundColor: 'transparent', cursor: 'pointer' }}>
                      <Pencil className="w-5 h-5" style={{ color: '#FFF' }} />
                    </button>
                  </div>
                </div>

                {/* Разделитель */}
                <div className="mt-4 w-full h-px" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }} />

                {/* Profile privacy — Figma 1625:21904 */}
                <div className="mt-6 flex flex-col gap-6">
                {DESKTOP_SETTINGS_SHOW_PRIVACY && (
                  <div className="flex flex-col gap-3">
                    <h3 className="m-0 text-[24px] font-medium leading-[28px] tracking-[-0.4492px] text-white" style={{ fontFamily: 'Inter, sans-serif' }}>Profile privacy</h3>
                    <div className="relative">
                      <button onClick={() => setIsPrivacyDropdownOpen(!isPrivacyDropdownOpen)} className="w-full h-[46px] px-4 rounded-[8px] flex items-center justify-between" style={{ backgroundColor: 'rgba(79, 79, 89, 0.26)', border: 'none', cursor: 'pointer' }}>
                        <span className="text-[16px] font-normal leading-[20px] tracking-[-0.1504px]" style={{ fontFamily: 'Inter, sans-serif', color: '#f4f4f5' }}>{privacySetting === 'public' ? 'Public' : privacySetting === 'friends' ? 'Friends' : 'Private'}</span>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ transform: isPrivacyDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}><path d="M4 6L8 10L12 6" stroke="#71717a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </button>
                      {isPrivacyDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-1 py-1 rounded-lg z-10" style={{ backgroundColor: '#242426', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                          <button onClick={() => { setPrivacySetting('public'); setIsPrivacyDropdownOpen(false) }} className="w-full px-4 py-2 text-left hover:bg-white/5" style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px', color: '#FFF', border: 'none', backgroundColor: 'transparent', cursor: 'pointer' }}>Public</button>
                          <button onClick={() => { setPrivacySetting('friends'); setIsPrivacyDropdownOpen(false) }} className="w-full px-4 py-2 text-left hover:bg-white/5" style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px', color: '#FFF', border: 'none', backgroundColor: 'transparent', cursor: 'pointer' }}>Friends</button>
                          <button onClick={() => { setPrivacySetting('private'); setIsPrivacyDropdownOpen(false) }} className="w-full px-4 py-2 text-left hover:bg-white/5" style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px', color: '#FFF', border: 'none', backgroundColor: 'transparent', cursor: 'pointer' }}>Private</button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                  {/* Help — Figma 1625:21917 */}
                  <div className="flex flex-col gap-3">
                    <h3 className="m-0 text-[24px] font-medium leading-[28px] tracking-[-0.4492px] text-white" style={{ fontFamily: 'Inter, sans-serif' }}>Help</h3>
                    <div className="flex flex-col gap-6">
                      {/* Support */}
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[20px] font-normal leading-[24px] tracking-[-0.3125px] text-white" style={{ fontFamily: 'Inter, sans-serif' }}>Support</span>
                        <button onClick={openFeedbackEmail} className="shrink-0 rounded-[8px] px-4 py-[10px] transition-colors hover:bg-[#2a2a2e]" style={{ backgroundColor: '#242426', border: 'none', cursor: 'pointer' }}>
                          <span className="text-[16px] font-medium leading-[20px] tracking-[-0.064px] text-white whitespace-nowrap" style={{ fontFamily: 'Inter, sans-serif' }}>Feedback</span>
                        </button>
                      </div>
                      {/* Delete */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[20px] font-normal leading-[24px] tracking-[-0.3125px] text-white" style={{ fontFamily: 'Inter, sans-serif' }}>Delete account</span>
                          <span className="text-[14px] font-normal leading-[16px]" style={{ fontFamily: 'Inter, sans-serif', color: '#71717a' }}>Deactivate sign-in. Email and phone will be kept for newsletters</span>
                        </div>
                        {!showDeleteConfirm ? (
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteAccountError(null)
                              setShowDeleteConfirm(true)
                            }}
                            className="shrink-0 rounded-[8px] px-4 py-[10px] transition-colors hover:bg-[#2a2a2e]"
                            style={{ backgroundColor: '#242426', border: 'none', cursor: 'pointer' }}
                          >
                            <span className="text-[16px] font-medium leading-[20px] tracking-[-0.064px] text-white whitespace-nowrap" style={{ fontFamily: 'Inter, sans-serif' }}>Delete</span>
                          </button>
                        ) : (
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex gap-2">
                              <button type="button" onClick={handleDeactivateAccount} disabled={isDeletingAccount} className="px-4 py-2 rounded-lg" style={{ backgroundColor: '#ef4444', color: '#FFF', fontSize: '14px', fontWeight: 500, border: 'none', cursor: isDeletingAccount ? 'wait' : 'pointer' }}>{isDeletingAccount ? '...' : 'Yes'}</button>
                              <button type="button" onClick={() => { setShowDeleteConfirm(false); setDeleteAccountError(null) }} className="px-4 py-2 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: '#FFF', fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer' }}>No</button>
                            </div>
                            {deleteAccountError && (
                              <span className="text-[13px] text-right max-w-[280px]" style={{ fontFamily: 'Inter, sans-serif', color: '#f87171' }}>{deleteAccountError}</span>
                            )}
                          </div>
                        )}
                      </div>
                      {deleteAccountError && !showDeleteConfirm && (
                        <p className="m-0 text-[13px]" style={{ fontFamily: 'Inter, sans-serif', color: '#f87171' }}>{deleteAccountError}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {DESKTOP_SETTINGS_SHOW_NOTIFICATIONS && activeSettingsTab === 'notifications' && (
              <div className="flex flex-col gap-6">
                <h2 className="m-0 text-[24px] font-medium leading-[28px] tracking-[-0.384px] text-white" style={{ fontFamily: 'Inter, sans-serif' }}>Notifications</h2>
                <div className="flex flex-col gap-4">
                  {[
                    { key: 'promotionalEmails' as const, title: 'Promotional emails', desc: 'Receive emails about new products and features' },
                    { key: 'socialUpdates' as const, title: 'Social updates', desc: 'Notifications about new followers and friend activity' },
                    { key: 'securityAlerts' as const, title: 'Security alerts', desc: 'Get alerts about sign-ins and suspicious activity' },
                    { key: 'projectActivity' as const, title: 'Project activity', desc: 'Notifications about competitions and courses' },
                  ].map(({ key, title, desc }) => (
                    <div key={key} className="flex items-center justify-between">
                      <div className="flex flex-col gap-0.5">
                        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '16px', fontWeight: 400, color: '#FFF' }}>{title}</span>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '12px', color: '#71717a' }}>{desc}</span>
                      </div>
                      <button onClick={() => setNotificationSettings(prev => ({ ...prev, [key]: !prev[key] }))} className="w-10 h-6 rounded-full relative transition-colors" style={{ backgroundColor: notificationSettings[key] ? '#6553c9' : '#373740', border: 'none', cursor: 'pointer' }}>
                        <div className="w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform" style={{ transform: notificationSettings[key] ? 'translateX(18px)' : 'translateX(2px)' }} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSettingsTab === 'security' && (
              <div className="flex flex-col gap-6" data-node-id="1625:22235">
                <h2
                  className="m-0 text-[24px] font-medium leading-[28px] tracking-[-0.4492px] text-white"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Security
                </h2>

                <div className="flex flex-col gap-6 rounded-[14px] pt-[25px] pb-[1px]">
                  {/* Password — Figma 1625:22239 */}
                  <div className="flex items-center gap-4">
                    <div
                      className="shrink-0 size-[48px] rounded-full flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(97, 95, 255, 0.1)' }}
                    >
                      <Lock className="w-6 h-6" style={{ color: '#615fff' }} />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <span
                        className="text-[20px] font-medium leading-[24px] tracking-[-0.3125px] text-white"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        Password
                      </span>
                      <span
                        className="text-[16px] font-normal leading-[20px] tracking-[-0.1504px]"
                        style={{ fontFamily: 'Inter, sans-serif', color: '#71717a' }}
                      >
                        {formatPasswordSecuritySubtitle(
                          hasPasswordInDb,
                          securitySettings.passwordLastChanged,
                          profile?.createdAt,
                        )}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={openPasswordChangeModal}
                      className="shrink-0 h-[42px] flex items-center justify-center rounded-[8px] px-[12px] transition-colors hover:bg-[#2a2a2e]"
                      style={{ backgroundColor: '#242426', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '14px', fontWeight: 500, color: '#FFF', letterSpacing: '-0.056px', lineHeight: '20px', boxSizing: 'border-box' }}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile settings — Figma 2397:9253 */}
      {activeTab === 'settings' && !isViewingOtherProfile && (
        <div
          className="md:hidden w-full max-w-[1130px] flex flex-col gap-8"
          style={{ fontFamily: 'Inter, sans-serif' }}
          data-node-id="2397:9253"
        >
          {/* Account */}
          <section className="flex flex-col gap-4 w-full" data-node-id="2397:9535">
            <h2 className="m-0 text-[24px] font-medium leading-7 tracking-[-0.384px] text-white">
              Account
            </h2>

            {/* Аватар + кнопка «Change» */}
            <div className="flex h-[72px] items-center justify-between w-full" data-node-id="2567:19685">
              <div className="flex items-center gap-4">
                <div
                  className="size-[56px] rounded-lg overflow-hidden flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                >
                  {profile?.avatar ? (
                    <img
                      src={profile.avatar}
                      alt={profile?.name || ''}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-7 h-7" style={{ color: '#71717a' }} />
                  )}
                </div>
                <span className="text-[20px] font-medium leading-6 tracking-[-0.28px] text-white max-w-[110px]">
                  Profile photo
                </span>
              </div>
              <label
                className="shrink-0 flex items-center justify-center h-[48px] rounded-[10px] px-4 cursor-pointer transition-colors hover:bg-[#2a2a2e]"
                style={{ backgroundColor: '#242426', boxSizing: 'border-box' }}
              >
                <span className="text-[16px] font-medium leading-5 tracking-[-0.064px] text-white px-1">
                  Change
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const formData = new FormData()
                    formData.append('avatar', file)
                    try {
                      const response = await fetch('/api/profile/avatar', { method: 'POST', body: formData })
                      if (response.ok) {
                        const data = await response.json()
                        setProfile({ ...profile, avatar: data.avatarUrl })
                        if (update) update({ ...session, user: { ...session?.user, image: data.avatarUrl } })
                      }
                    } catch (error) {
                      console.error('Error uploading avatar:', error)
                    }
                  }}
                />
              </label>
            </div>

            {/* Поля профиля — клик превращает строку at форму редактирования */}
            {([
              { field: 'name' as const, label: 'Full name', value: profile?.name, editable: true },
              { field: 'username' as const, label: 'Leaderboard display name', value: profile?.username ? `@${profile.username}` : undefined, editable: true, prefix: '@' },
              { field: 'email' as const, label: 'E-mail*', value: profile?.email, editable: false },
            ]).map(({ field, label, value, editable, prefix }) => {
              const isEditing = editable && editingField === field
              if (isEditing) {
                return (
                  <div
                    key={field}
                    className="w-full rounded-lg flex flex-col gap-3 pl-4 pr-3 py-3"
                    style={{ backgroundColor: 'rgba(79,79,89,0.16)' }}
                  >
                    <div className="flex flex-col gap-1 w-full">
                      <span className="text-[12px] leading-4" style={{ color: '#a4a4b2' }}>
                        {label}
                      </span>
                      <div className="flex items-center gap-1">
                        {prefix && (
                          <span className="text-[16px] leading-6 tracking-[-0.128px] text-white">
                            {prefix}
                          </span>
                        )}
                        <input
                          type="text"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          autoFocus
                          className="flex-1 bg-transparent text-white text-[16px] leading-6 tracking-[-0.128px] outline-none border-none p-0 m-0"
                          style={{ fontFamily: 'Inter, sans-serif' }}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 w-full">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!profile) return
                          try {
                            if (field === 'name') {
                              await handleSaveProfile({ ...profile, name: editingValue.trim() }, false)
                            } else if (field === 'username') {
                              await handleSaveProfile({ ...profile, username: editingValue.trim() }, false)
                            }
                            setEditingField(null)
                            setEditingValue('')
                          } catch (err) {
                            console.error('Save profile failed', err)
                          }
                        }}
                        className="flex-1 h-11 rounded-lg flex items-center justify-center text-[15px] font-semibold leading-5 tracking-[-0.18px] text-white transition-opacity hover:opacity-90"
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          background:
                            'linear-gradient(162deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingField(null)
                          setEditingValue('')
                        }}
                        className="flex-1 h-11 rounded-lg flex items-center justify-center text-[15px] font-semibold leading-5 tracking-[-0.18px] transition-opacity hover:opacity-90"
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          backgroundColor: '#FFFFFF',
                          color: '#1a1a1f',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )
              }
              return (
                <button
                  key={field}
                  type="button"
                  onClick={
                    editable
                      ? () => {
                          setEditingField(field)
                          setEditingValue(field === 'username' ? (profile?.username || '') : (profile?.[field] || ''))
                        }
                      : undefined
                  }
                  disabled={!editable}
                  className="w-full flex items-center rounded-lg pl-4 pr-3 py-2 text-left transition-colors hover:bg-[rgba(79,79,89,0.24)] disabled:cursor-default disabled:hover:bg-[rgba(79,79,89,0.16)]"
                  style={{
                    backgroundColor: 'rgba(79,79,89,0.16)',
                    minHeight: 56,
                    border: 'none',
                    cursor: editable ? 'pointer' : 'default',
                  }}
                >
                  <div className="flex flex-col py-2 flex-1 min-w-0">
                    {value ? (
                      <>
                        <span className="text-[12px] leading-4 truncate" style={{ color: '#a4a4b2' }}>
                          {label}
                        </span>
                        <span className="text-[16px] leading-6 tracking-[-0.128px] text-white truncate">
                          {value}
                        </span>
                      </>
                    ) : (
                      <span className="text-[16px] leading-6 tracking-[-0.128px]" style={{ color: '#a4a4b2' }}>
                        {label}
                      </span>
                    )}
                  </div>
                </button>
              )
            })}

          </section>

          {/* Security */}
          <section className="flex flex-col gap-4 w-full" data-node-id="2414:22999">
            <h2 className="m-0 text-[24px] font-medium leading-7 tracking-[-0.384px] text-white">
              Security
            </h2>

            {/* Password — карточка или inline-форма редактирования */}
            <div
              className="rounded-lg flex flex-col gap-5 p-5"
              style={{ backgroundColor: '#151519' }}
              data-node-id="2411:22080"
            >
              <div className="flex gap-4 items-start w-full">
                <div
                  className="shrink-0 size-12 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: 'rgba(97,95,255,0.1)' }}
                >
                  <Lock className="w-6 h-6" style={{ color: '#615fff' }} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <span className="text-[20px] font-medium leading-6 tracking-[-0.3125px] text-white">
                    {passwordChangeStep === 'email-code' && isPasswordModalOpen
                      ? 'Code from email'
                      : 'Password'}
                  </span>
                  <span
                    className="text-[16px] font-normal leading-5 tracking-[-0.1504px]"
                    style={{ color: '#71717a' }}
                  >
                    {isPasswordModalOpen && passwordChangeStep === 'email-code'
                      ? `We sent a code to ${profile?.email}`
                      : formatPasswordSecuritySubtitle(
                          hasPasswordInDb,
                          securitySettings.passwordLastChanged,
                          profile?.createdAt,
                        )}
                  </span>
                </div>
              </div>

              {isPasswordModalOpen ? (
                <>
                  {passwordChangeStep === 'email-code' ? (
                    <div className="flex flex-col gap-2 w-full">
                      <label className="text-[12px] leading-4" style={{ color: '#a4a4b2' }}>
                        6-digit code
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        value={passwordEmailCode}
                        onChange={(e) => {
                          setPasswordEmailCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                          setPasswordError('')
                        }}
                        placeholder="000000"
                        autoFocus
                        className="w-full px-4 py-3 rounded-lg text-center text-xl font-mono outline-none border-none"
                        style={{
                          backgroundColor: 'rgba(79,79,89,0.16)',
                          color: '#FFF',
                          letterSpacing: '0.3em',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 w-full">
                      {passwordChangeStep === 'credentials' && (
                        <div className="flex flex-col gap-2 w-full">
                          <label className="text-[12px] leading-4" style={{ color: '#a4a4b2' }}>
                            Current password
                          </label>
                          <input
                            type="password"
                            value={passwordForm.currentPassword}
                            onChange={(e) => {
                              setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                              setPasswordError('')
                            }}
                            placeholder="Enter current password"
                            autoComplete="current-password"
                            className="w-full px-4 py-3 rounded-lg outline-none border-none"
                            style={{
                              backgroundColor: 'rgba(79,79,89,0.16)',
                              color: '#FFF',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '15px',
                            }}
                          />
                        </div>
                      )}
                      <div className="flex flex-col gap-2 w-full">
                        <label className="text-[12px] leading-4" style={{ color: '#a4a4b2' }}>
                          New password
                        </label>
                        <input
                          type="password"
                          value={passwordForm.newPassword}
                          onChange={(e) => {
                            setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                            setPasswordError('')
                          }}
                          placeholder="Enter new password"
                          autoComplete="new-password"
                          className="w-full px-4 py-3 rounded-lg outline-none border-none"
                          style={{
                            backgroundColor: 'rgba(79,79,89,0.16)',
                            color: '#FFF',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '15px',
                          }}
                        />
                      </div>
                      <div className="flex flex-col gap-2 w-full">
                        <label className="text-[12px] leading-4" style={{ color: '#a4a4b2' }}>
                          Confirm password
                        </label>
                        <input
                          type="password"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => {
                            setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                            setPasswordError('')
                          }}
                          placeholder="Repeat new password"
                          autoComplete="new-password"
                          className="w-full px-4 py-3 rounded-lg outline-none border-none"
                          style={{
                            backgroundColor: 'rgba(79,79,89,0.16)',
                            color: '#FFF',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '15px',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {passwordError && (
                    <p
                      className="m-0 text-[13px] leading-5"
                      style={{ color: '#ef4444', fontFamily: 'Inter, sans-serif' }}
                    >
                      {passwordError}
                    </p>
                  )}

                  <div className="flex gap-2 w-full">
                    {passwordChangeStep === 'email-code' ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (passwordEmailCode.length !== 6) {
                            setPasswordError('Enter 6-digit code')
                            return
                          }
                          setPasswordError('')
                          setPasswordChangeStep('new-password')
                        }}
                        disabled={passwordEmailCode.length !== 6}
                        className="flex-1 h-11 rounded-lg flex items-center justify-center text-[15px] font-semibold leading-5 tracking-[-0.18px] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          background:
                            'linear-gradient(162deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                          border: 'none',
                          cursor: passwordEmailCode.length !== 6 ? 'default' : 'pointer',
                          order: 2,
                        }}
                      >
                        Next
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={submitPasswordChange}
                        disabled={
                          isSavingPassword ||
                          !passwordForm.newPassword ||
                          !passwordForm.confirmPassword ||
                          (passwordChangeStep === 'credentials' && !passwordForm.currentPassword)
                        }
                        className="flex-1 h-11 rounded-lg flex items-center justify-center text-[15px] font-semibold leading-5 tracking-[-0.18px] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          background:
                            'linear-gradient(162deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                          border: 'none',
                          cursor: 'pointer',
                          order: 2,
                        }}
                      >
                        {isSavingPassword ? 'Saving...' : 'Save'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (passwordChangeStep === 'new-password') {
                          setPasswordChangeStep('email-code')
                          setPasswordError('')
                          return
                        }
                        closePasswordChangeModal()
                      }}
                      className="flex-1 h-11 rounded-lg flex items-center justify-center text-[15px] font-semibold leading-5 tracking-[-0.18px] transition-opacity hover:opacity-90"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        backgroundColor: '#FFFFFF',
                        color: '#1a1a1f',
                        border: 'none',
                        cursor: 'pointer',
                        order: 1,
                      }}
                    >
                      {passwordChangeStep === 'new-password' ? 'Back' : 'Cancel'}
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={openPasswordChangeModal}
                  className="w-full h-[52px] rounded-[10px] flex items-center justify-center transition-colors hover:bg-[#2a2a2e]"
                  style={{ backgroundColor: '#242426', border: 'none', cursor: 'pointer', boxSizing: 'border-box' }}
                >
                  <span className="text-[16px] font-medium leading-6 tracking-[-0.128px] text-white">
                    Edit
                  </span>
                </button>
              )}
            </div>

          </section>

          {/* Help */}
          <section className="flex flex-col gap-4 w-full" data-node-id="2414:22115">
            <h2 className="m-0 text-[24px] font-medium leading-7 tracking-[-0.384px] text-white">
              Help
            </h2>
            <button
              type="button"
              onClick={openFeedbackEmail}
              className="w-full rounded-lg flex items-center justify-center px-6 py-4 transition-colors hover:bg-[#2a2a2e]"
              style={{ backgroundColor: '#242426', border: 'none', cursor: 'pointer' }}
            >
              <span className="text-[17px] font-semibold leading-6 tracking-[-0.204px] text-white">
                Feedback
              </span>
            </button>
            <button
              type="button"
              onClick={async () => {
                const { signOut } = await import('next-auth/react')
                await signOut({ callbackUrl: '/' })
              }}
              className="w-full rounded-lg flex items-center justify-center px-6 py-4 transition-colors hover:bg-[#2a2a2e]"
              style={{ backgroundColor: '#242426', border: 'none', cursor: 'pointer' }}
            >
              <span className="text-[17px] font-semibold leading-6 tracking-[-0.204px] text-white">
                Log out
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full rounded-lg flex items-center justify-center px-6 py-4 transition-opacity hover:opacity-90"
              style={{ backgroundColor: '#fa5255', border: 'none', cursor: 'pointer' }}
            >
              <span className="text-[17px] font-semibold leading-6 tracking-[-0.204px] text-white">
                Delete account
              </span>
            </button>
          </section>
        </div>
      )}

            {/* Competition / Bug bounty — макет Workspace block-3 */}
      <section
        className={`relative w-screen flex-col items-center gap-[30px] py-10 sm:py-14 md:py-16 px-3 sm:px-4 md:px-10 ${
          hideProfileExtrasOutsideProfileTab
            ? 'hidden'
            : hideMobileProfileActivityBlock
              ? 'hidden md:flex'
              : 'flex'
        }`}
        style={{ backgroundColor: '#0B0B0B', overflow: 'clip' }}
      >
        {/* Свечения фона — lighten убирает тёмные пиксели PNG, оставляя только яркое свечение. Только md+ */}
        <img
          src={PROFILE_GLOW_LEFT}
          alt=""
          aria-hidden
          className="hidden md:block pointer-events-none absolute w-[900px] h-auto left-0 top-0 -translate-x-[10%] -translate-y-[5%]"
          style={{ mixBlendMode: 'lighten', opacity: 0.8 }}
          decoding="async"
        />
        <img
          src={PROFILE_GLOW_RIGHT}
          alt=""
          aria-hidden
          className="hidden md:block pointer-events-none absolute w-[1100px] h-auto right-0 bottom-0 translate-x-[5%] translate-y-[10%]"
          style={{ mixBlendMode: 'lighten', opacity: 0.8 }}
          decoding="async"
        />
        <div className="relative z-10 w-full max-w-[1130px] mx-auto flex flex-col gap-5 md:gap-[30px]">
          <div
            className={`${PROFILE_SEGMENTED_CONTROL_CLASS} ${
              showMobileCompetitionTabSwitcher ? '' : 'hidden md:flex'
            }`}
            style={PROFILE_SEGMENTED_CONTROL_STYLE}
          >
            <button
              type="button"
              onClick={() => setCompetitionTab('competitions')}
              className={PROFILE_SEGMENTED_TAB_CLASS}
              style={{
                ...PROFILE_SEGMENTED_TAB_STYLE,
                background: competitionTab === 'competitions' ? '#FFFFFF' : 'transparent',
              }}
            >
              <span
                className={`${PROFILE_SEGMENTED_TAB_LABEL_CLASS} ${
                  competitionTab === 'competitions' ? 'text-[#1a1a1f]' : 'text-white'
                }`}
                style={profileSegmentedTabLabelStyle}
              >
                Competition
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCompetitionTab('bug_bounty')}
              className={PROFILE_SEGMENTED_TAB_CLASS}
              style={{
                ...PROFILE_SEGMENTED_TAB_STYLE,
                background: competitionTab === 'bug_bounty' ? '#FFFFFF' : 'transparent',
              }}
            >
              <span
                className={`${PROFILE_SEGMENTED_TAB_LABEL_CLASS} ${
                  competitionTab === 'bug_bounty' ? 'text-[#1a1a1f]' : 'text-white'
                }`}
                style={profileSegmentedTabLabelStyle}
              >
                Bug bounty
              </span>
            </button>
          </div>

          <div className="relative w-full" style={{ display: 'grid' }}>
            <div
              style={{
                gridArea: '1/1',
                display: competitionTab === 'competitions' ? 'block' : 'none',
              }}
            >
                      <>
                          {isLoadingCompetitions ? (
                            <div className={profileActivityLoadingClass}>
                              <Loader2 className="w-8 h-8 animate-spin text-white" />
                            </div>
                          ) : profileCompetitionsToShow.length > 0 ? (
                            <div className="flex flex-col gap-0 sm:gap-14 md:gap-20">
                              {profileCompetitionsToShow.map((competition, index) => (
                                <div key={competition.id} className="flex flex-col w-full">
                                  <ProfileMobileActivityGlow>
                                  {/* Mobile card — Figma 2314:10154. Фон карточки = полная картинка соревнования */}
                                  <div
                                    className="relative w-full overflow-hidden rounded-lg flex flex-col gap-5 p-5"
                                    style={{ backgroundColor: '#0B0B0B' }}
                                    data-node-id="2314:10154"
                                  >
                                    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                                      <CompetitionAdjustedImage
                                        src={
                                          competition.profileMobileImageUrl ||
                                          '/assets/products/cardfortest.png'
                                        }
                                        slot="profileMobile"
                                        adjustments={competition.imageAdjustments}
                                        wrap={false}
                                      />
                                    </div>
                                    <div className="relative z-10 flex flex-col gap-[14px] w-full">
                                      <h3
                                        className="m-0 text-[24px] font-medium leading-7 tracking-[-0.384px] text-white"
                                        style={{ fontFamily: 'Inter, sans-serif' }}
                                      >
                                        {competition.title}
                                      </h3>
                                      {competition.subtitle && (
                                        <p
                                          className="m-0 text-[14px] font-normal leading-5 tracking-[-0.056px]"
                                          style={{
                                            fontFamily: 'Inter, sans-serif',
                                            color: 'rgba(255, 255, 255, 0.72)',
                                          }}
                                        >
                                          {competition.subtitle}
                                        </p>
                                      )}
                                    </div>

                                    {isTradingCompetition(competition) &&
                                    typeof competition.score === 'number' ? (
                                      <p
                                        className="relative z-10 m-0 uppercase"
                                        style={{ fontFamily: 'Inter, sans-serif' }}
                                      >
                                        <span
                                          className="text-[16px] font-medium leading-6 tracking-[-0.128px]"
                                          style={{ color: '#c0c0cc' }}
                                        >
                                          {getTradingBalanceChangeLabel(competition.score)}:{' '}
                                        </span>
                                        <span
                                          className="text-[20px] font-medium leading-6 tracking-[-0.28px]"
                                          style={{
                                            color: getTradingBalanceChangeColor(competition.score),
                                          }}
                                        >
                                          {formatCompetitionScoreValue(
                                            competition.score,
                                            'profit_loss',
                                          )}
                                        </span>
                                      </p>
                                    ) : competition.status === 'in_progress' &&
                                      competition.progress !== undefined ? (
                                      <p
                                        className="relative z-10 m-0 uppercase"
                                        style={{ fontFamily: 'Inter, sans-serif' }}
                                      >
                                        <span
                                          className="text-[16px] font-medium leading-6 tracking-[-0.128px]"
                                          style={{ color: '#c0c0cc' }}
                                        >
                                          Balance growth by strategy:{' '}
                                        </span>
                                        <span
                                          className="text-[20px] font-medium leading-6 tracking-[-0.28px]"
                                          style={{ color: '#1d9169' }}
                                        >
                                          {competition.progress}%
                                        </span>
                                      </p>
                                    ) : (competition.status === 'completed' ||
                                        competition.status === 'calculating') &&
                                      competition.score !== undefined ? (
                                      <div className="flex flex-col gap-1.5">
                                        <p
                                          className="m-0 text-[20px] font-medium leading-6 tracking-[-0.28px] uppercase"
                                          style={{
                                            fontFamily: 'Inter, sans-serif',
                                            background:
                                              'linear-gradient(90deg, #fdb938 6.62%, #ed6b51 100%)',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                          }}
                                        >
                                          Score:{' '}
                                          {formatCompetitionScoreValue(
                                            competition.score,
                                            competition.scoringMode,
                                          )}
                                        </p>
                                        <p
                                          className="m-0 text-[14px] leading-5 tracking-[-0.056px] text-white"
                                          style={{ fontFamily: 'Inter, sans-serif' }}
                                        >
                                          {competition.status === 'calculating'
                                            ? 'Calculating results'
                                            : 'Result confirmed'}
                                        </p>
                                      </div>
                                    ) : null}

                                    {/* Spacer под визуал монитора on the background карточки — Figma 2314:10686 */}
                                    <div className="relative z-10 w-full opacity-0 pointer-events-none" style={{ aspectRatio: '296 / 240' }} aria-hidden />

                                    <div className="relative z-10 flex flex-col gap-3 w-full">
                                      {competition.status === 'in_progress' && competition.mentorId && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            router.push(`/users/${competition.mentorId}`)
                                          }
                                          className="w-full h-[56px] rounded-lg flex items-center justify-center px-6 text-[17px] font-semibold leading-6 tracking-[-0.204px] text-white transition-opacity hover:opacity-90"
                                          style={{
                                            fontFamily: 'Inter, sans-serif',
                                            background:
                                              'linear-gradient(162deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                                          }}
                                        >
                                          Contact mentor
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          router.push(
                                            competition.competitionSlug
                                              ? `/competitions/${competition.competitionSlug}`
                                              : '/competitions',
                                          )
                                        }
                                        className="w-full h-[56px] rounded-lg flex items-center justify-center px-6 text-[17px] font-semibold leading-6 tracking-[-0.204px] text-[#ebebf2] transition-colors hover:bg-[#2e2b32]"
                                        style={{
                                          fontFamily: 'Inter, sans-serif',
                                          backgroundColor: '#2f2f37',
                                        }}
                                        data-node-id="2603:4902"
                                      >
                                        Competition page
                                      </button>
                                    </div>
                                  </div>

                                  {!isViewingOtherProfile &&
                                    competitionCredentials[competition.id] &&
                                    competitionCredentials[competition.id].status === 'assigned' && (
                                      <div className="mt-3 w-full">
                                        <ProfileCompetitionCredentialMobile
                                          competitionId={competition.id}
                                          competitionType={competition.competitionType}
                                          status={competitionCredentials[competition.id].status}
                                          credential={
                                            competitionCredentials[competition.id].credential
                                          }
                                          copiedFieldKey={copiedCredField}
                                          onCopy={(value, fieldKey) => {
                                            void navigator.clipboard.writeText(value)
                                            setCopiedCredField(fieldKey)
                                            setTimeout(() => setCopiedCredField(null), 2000)
                                          }}
                                        />
                                      </div>
                                    )}
                                  </ProfileMobileActivityGlow>

                                  {/* Desktop card (md+) — без изменений */}
                                  <div className="hidden md:block relative w-full overflow-hidden rounded-lg px-4 sm:px-10 py-6 sm:py-[25px]">
                                    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
                                      <div className="absolute inset-0">
                                        <CompetitionAdjustedImage
                                          src={
                                            competition.profileDesktopImageUrl ||
                                            competition.imageUrl ||
                                            PROFILE_COMPETITION_CARD_BG
                                          }
                                          slot="profileDesktop"
                                          adjustments={competition.imageAdjustments}
                                          className="h-full w-full"
                                        />
                                      </div>
                                    </div>
                                  <div className="relative z-10 w-full overflow-hidden sm:min-h-[305px] pb-8 sm:pb-[32px]">
                                    <div className="flex flex-col items-start w-full sm:max-w-[calc(100%-230px)]">
                                      <div className="flex flex-col gap-2.5 sm:gap-[10px]">
                                        <h3 
                                          className={`${interTight.className} m-0 text-[20px] sm:text-[28px] font-medium leading-7 sm:leading-8 tracking-[-0.504px] text-white`}
                                        >
                                          {competition.title}
                                        </h3>
                                        <p 
                                          className="m-0 text-[14px] sm:text-[18px] font-medium leading-6 sm:leading-6 tracking-[-0.216px]"
                                          style={{ color: 'rgba(255, 255, 255, 0.56)' }}
                                        >
                                          {competition.subtitle}
                                        </p>
                                      </div>
                          
                                      <div className="mt-6 sm:mt-[30px] flex w-full flex-col items-start gap-[30px]">
                                        {isTradingCompetition(competition) &&
                                        typeof competition.score === 'number' ? (
                                          <p
                                            className={`${interTight.className} text-[18px] sm:text-[24px] font-medium leading-7 tracking-[-0.384px]`}
                                            style={{ color: '#FFF' }}
                                          >
                                            {getTradingBalanceChangeLabel(competition.score)}:{' '}
                                            <span
                                              style={{
                                                color: getTradingBalanceChangeColor(competition.score),
                                              }}
                                            >
                                              {formatCompetitionScoreValue(
                                                competition.score,
                                                'profit_loss',
                                              )}
                                            </span>
                                          </p>
                                        ) : (
                                          <>
                                            {competition.status === 'in_progress' &&
                                              competition.progress !== undefined && (
                                                <p
                                                  className={`${interTight.className} text-[18px] sm:text-[24px] font-medium leading-7 tracking-[-0.384px]`}
                                                  style={{ color: '#FFF' }}
                                                >
                                                  Balance growth by strategy:{' '}
                                                  <span style={{ color: '#1d9169' }}>
                                                    {competition.progress}%
                                                  </span>
                                                </p>
                                              )}

                                            {(competition.status === 'completed' ||
                                              competition.status === 'calculating') &&
                                              competition.score !== undefined && (
                                                <div className="flex flex-col gap-1.5 w-full max-w-full sm:max-w-[550px]">
                                                  <p
                                                    className={`${interTight.className} text-[18px] sm:text-[24px] font-medium leading-7 tracking-[-0.384px]`}
                                                    style={{
                                                      background:
                                                        'linear-gradient(90deg, #fdb938 6.62%, #ed6b51 100%)',
                                                      WebkitBackgroundClip: 'text',
                                                      WebkitTextFillColor: 'transparent',
                                                    }}
                                                  >
                                                    Score:{' '}
                                                    {formatCompetitionScoreValue(
                                                      competition.score,
                                                      competition.scoringMode,
                                                    )}
                                                  </p>
                                                  <p className="text-[13px] sm:text-[18px] leading-5 sm:leading-6 tracking-[-0.216px] text-white">
                                                    {competition.status === 'calculating'
                                                      ? 'Calculating results'
                                                      : 'Result confirmed'}
                                                  </p>
                                                </div>
                                              )}
                                          </>
                                        )}
                            
                                        {/* Buttons */}
                                        <div className="flex flex-col sm:flex-row flex-wrap gap-4 sm:gap-5 w-full sm:w-auto">
                                          {competition.status === 'in_progress' && competition.mentorId && (
                                            <button
                                              onClick={() => router.push(`/users/${competition.mentorId}`)}
                                              className="px-5 sm:px-8 py-3.5 sm:py-4 rounded-lg font-semibold text-[14px] sm:text-[17px] leading-6 tracking-[-0.204px] text-white transition-opacity hover:opacity-90 w-full sm:w-auto min-h-[48px] sm:min-h-[52px] inline-flex items-center justify-center"
                                              style={{ background: 'linear-gradient(162deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)' }}
                                            >
                                              Contact mentor
                                            </button>
                                          )}
                                          <button
                                            onClick={() => router.push(competition.competitionSlug ? `/competitions/${competition.competitionSlug}` : '/competitions')}
                                            className="px-5 sm:px-8 py-3.5 sm:py-4 rounded-lg font-semibold text-[14px] sm:text-[17px] leading-6 tracking-[-0.204px] text-[#ebebf2] transition-colors hover:bg-[#2e2b32] w-full sm:w-auto min-h-[48px] sm:min-h-[52px] inline-flex items-center justify-center"
                                            style={{ backgroundColor: '#2f2f37' }}
                                          >
                                            Competition page
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  </div>

                                  {/* Desktop credentials section — below card, full-width input only */}
                                  {!isViewingOtherProfile && competitionCredentials[competition.id] && competitionCredentials[competition.id].status !== 'none' && (
                                    <div className="hidden md:flex flex-col gap-4 mt-5 w-full">
                                      {competitionCredentials[competition.id].status === 'pending' ? (
                                        <div
                                          className="flex items-center gap-2 rounded-lg px-4 py-4 w-full"
                                          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}
                                        >
                                          <span className="text-[15px] leading-[22px]" style={{ color: '#fcd34d', fontFamily: 'Inter, sans-serif' }}>
                                            Waiting for credentials
                                          </span>
                                        </div>
                                      ) : competitionCredentials[competition.id].credential ? (
                                        <div className="flex flex-col gap-4 w-full">
                                          {competitionCredentials[competition.id].credential!.apiKey && (
                                            <div
                                              className="flex items-center justify-between w-full gap-2 rounded-lg"
                                              style={{ background: '#2f2f37', padding: '8px 12px 8px 16px' }}
                                            >
                                              <div className="flex flex-col flex-1 min-w-0">
                                                <span className="text-[12px] leading-4 tracking-[-0.06px]" style={{ color: '#a4a4b2', fontFamily: 'Inter, sans-serif' }}>API token</span>
                                                <code
                                                  className="text-[16px] leading-6 tracking-[-0.128px] break-all"
                                                  style={{ color: 'rgba(255,255,255,0.56)', fontFamily: 'monospace' }}
                                                >
                                                  {competitionCredentials[competition.id].credential!.apiKey}
                                                </code>
                                              </div>
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  void navigator.clipboard.writeText(competitionCredentials[competition.id].credential!.apiKey!)
                                                  setCopiedCredField(`${competition.id}-apiKey`)
                                                  setTimeout(() => setCopiedCredField(null), 2000)
                                                }}
                                                className="flex-shrink-0 flex items-center justify-center w-6 h-6 p-0 border-0 bg-transparent cursor-pointer transition-opacity"
                                                style={{ opacity: copiedCredField === `${competition.id}-apiKey` ? 1 : 0.8 }}
                                                title="Copy"
                                              >
                                                {copiedCredField === `${competition.id}-apiKey` ? (
                                                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 13L9 17L19 7" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                                ) : (
                                                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M8 4V4C8 3.44772 8.44772 3 9 3H19C19.5523 3 20 3.44772 20 4V16C20 16.5523 19.5523 17 19 17H19" stroke="rgba(255,255,255,0.56)" strokeWidth="1.5" strokeLinecap="round"/><rect x="4" y="7" width="12" height="14" rx="1" stroke="rgba(255,255,255,0.56)" strokeWidth="1.5"/></svg>
                                                )}
                                              </button>
                                            </div>
                                          )}

                                          {competitionCredentials[competition.id].credential!.login && (
                                            <div className="flex gap-4 w-full">
                                              <div
                                                className="flex items-center justify-between flex-1 min-w-0 gap-2 rounded-lg"
                                                style={{ background: '#2f2f37', padding: '8px 12px 8px 16px' }}
                                              >
                                                <div className="flex flex-col flex-1 min-w-0">
                                                  <span className="text-[12px] leading-4 tracking-[-0.06px]" style={{ color: '#a4a4b2', fontFamily: 'Inter, sans-serif' }}>Login</span>
                                                  <span className="text-[16px] leading-6 tracking-[-0.128px] break-all" style={{ color: 'rgba(255,255,255,0.56)', fontFamily: 'Inter, sans-serif' }}>
                                                    {competitionCredentials[competition.id].credential!.login}
                                                  </span>
                                                </div>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    void navigator.clipboard.writeText(competitionCredentials[competition.id].credential!.login!)
                                                    setCopiedCredField(`${competition.id}-login`)
                                                    setTimeout(() => setCopiedCredField(null), 2000)
                                                  }}
                                                  className="flex-shrink-0 flex items-center justify-center w-6 h-6 p-0 border-0 bg-transparent cursor-pointer transition-opacity"
                                                  style={{ opacity: copiedCredField === `${competition.id}-login` ? 1 : 0.8 }}
                                                  title="Copy"
                                                >
                                                  {copiedCredField === `${competition.id}-login` ? (
                                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 13L9 17L19 7" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                                  ) : (
                                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M8 4V4C8 3.44772 8.44772 3 9 3H19C19.5523 3 20 3.44772 20 4V16C20 16.5523 19.5523 17 19 17H19" stroke="rgba(255,255,255,0.56)" strokeWidth="1.5" strokeLinecap="round"/><rect x="4" y="7" width="12" height="14" rx="1" stroke="rgba(255,255,255,0.56)" strokeWidth="1.5"/></svg>
                                                  )}
                                                </button>
                                              </div>
                                              <div
                                                className="flex items-center justify-between flex-1 min-w-0 gap-2 rounded-lg"
                                                style={{ background: '#2f2f37', padding: '8px 12px 8px 16px' }}
                                              >
                                                <div className="flex flex-col flex-1 min-w-0">
                                                  <span className="text-[12px] leading-4 tracking-[-0.06px]" style={{ color: '#a4a4b2', fontFamily: 'Inter, sans-serif' }}>Password</span>
                                                  <span className="text-[16px] leading-6 tracking-[-0.128px] break-all" style={{ color: 'rgba(255,255,255,0.56)', fontFamily: 'Inter, sans-serif' }}>
                                                    {competitionCredentials[competition.id].credential!.password}
                                                  </span>
                                                </div>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    void navigator.clipboard.writeText(competitionCredentials[competition.id].credential!.password!)
                                                    setCopiedCredField(`${competition.id}-password`)
                                                    setTimeout(() => setCopiedCredField(null), 2000)
                                                  }}
                                                  className="flex-shrink-0 flex items-center justify-center w-6 h-6 p-0 border-0 bg-transparent cursor-pointer transition-opacity"
                                                  style={{ opacity: copiedCredField === `${competition.id}-password` ? 1 : 0.8 }}
                                                  title="Copy"
                                                >
                                                  {copiedCredField === `${competition.id}-password` ? (
                                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 13L9 17L19 7" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                                  ) : (
                                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M8 4V4C8 3.44772 8.44772 3 9 3H19C19.5523 3 20 3.44772 20 4V16C20 16.5523 19.5523 17 19 17H19" stroke="rgba(255,255,255,0.56)" strokeWidth="1.5" strokeLinecap="round"/><rect x="4" y="7" width="12" height="14" rx="1" stroke="rgba(255,255,255,0.56)" strokeWidth="1.5"/></svg>
                                                  )}
                                                </button>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      ) : null}
                                    </div>
                                  )}

                                  {/* Divider — Figma 3041:8286. На мобилке ширина карточки, на десктопе full width. */}
                                  {index < profileCompetitionsToShow.length - 1 && (
                                    <div 
                                      className="block w-full max-w-[336px] sm:max-w-none h-px mx-auto my-5 sm:my-0 sm:mt-14 md:mt-16"
                                      style={{ 
                                        background: 'linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0.1) 100%)',
                                      }}
                                    />
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className={profileActivityEmptyClass}>
                              <p 
                                className="text-[15px] sm:text-[18px] leading-6 tracking-[-0.216px] text-center m-0"
                                style={{ color: 'rgba(255, 255, 255, 0.56)' }}
                              >
                                This user is not participating in any competitions yet
                              </p>
                              {!isViewingOtherProfile && (
                                <Link href="/competitions">
                                  <button
                                    className="px-8 sm:px-10 py-3.5 sm:py-4 rounded-lg font-semibold text-[14px] sm:text-[17px] leading-6 tracking-[-0.204px] text-[#ebebf2] transition-colors hover:bg-[#2e2b32] min-h-[52px] inline-flex items-center justify-center"
                                    style={{ backgroundColor: '#242127' }}
                                  >
                                    Find a competition
                                  </button>
                                </Link>
                              )}
                            </div>
                          )}
                      </>
            </div>

            <div
              style={{
                gridArea: '1/1',
                display: competitionTab === 'bug_bounty' ? 'block' : 'none',
              }}
            >
                      <>
                          {isLoadingBugBounty ? (
                            <div className={profileActivityLoadingClass}>
                              <Loader2 className="w-8 h-8 animate-spin text-white" />
                            </div>
                                          ) : profileBugBountyProgramsToShow.length > 0 ? (
                            <div className="flex flex-col gap-0 sm:gap-14 md:gap-20">
                              {profileBugBountyProgramsToShow.map((program, index) => {
                                const cardOverride = BUG_BOUNTY_PROFILE_CARD_OVERRIDES[program.id]
                                const cardTitle = cardOverride?.title ?? program.heroTitle
                                const cardSubtitle = cardOverride?.subtitle ?? program.subtitle
                                const productStat = bbProductStats[program.id]
                                const cardReportsSent = productStat?.reportsSent ?? 0
                                const cardReportsAccepted = productStat?.reportsAccepted ?? 0
                                const cardBg =
                                  program.id === 'core-platform'
                                    ? CORE_PLATFORM_DESKTOP_CARD_BG
                                    : program.id === 'strategy-lab'
                                      ? PROFILE_BUG_BOUNTY_CARD_BG
                                      : (BUG_BOUNTY_COVER_SRC[program.id] ?? PROFILE_BUG_BOUNTY_CARD_BG)
                                const cardBgMobile =
                                  BUG_BOUNTY_PROFILE_MOBILE_BG[program.id] ?? cardBg

                                return (
                                  <div key={program.id} className="flex flex-col w-full">
                                    <ProfileMobileActivityGlow>
                                    {/* Mobile card — Figma 2321:10798 */}
                                    <div
                                      className="relative w-full overflow-hidden rounded-lg flex flex-col gap-5 p-5"
                                      style={{ backgroundColor: '#0B0B0B' }}
                                      data-node-id="2321:10798"
                                    >
                                      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-lg">
                                        <img
                                          src={cardBgMobile}
                                          alt=""
                                          className="absolute inset-0 w-full h-full object-cover"
                                          decoding="async"
                                          aria-hidden
                                        />
                                        <div
                                          className="absolute inset-0"
                                          style={{
                                            backgroundImage:
                                              'linear-gradient(0deg, rgb(6, 6, 6) 0%, rgba(0, 0, 0, 0) 50%), linear-gradient(180deg, rgb(6, 6, 6) 0%, rgba(0, 0, 0, 0) 50%)',
                                          }}
                                        />
                                      </div>

                                      <div className="relative z-10 flex flex-col gap-[14px] w-full">
                                        <h3
                                          className="m-0 text-[24px] font-medium leading-7 tracking-[-0.384px] text-white"
                                          style={{ fontFamily: 'Inter, sans-serif' }}
                                        >
                                          {cardTitle}
                                        </h3>
                                        {cardSubtitle && (
                                          <p
                                            className="m-0 text-[14px] font-normal leading-5 tracking-[-0.056px]"
                                            style={{
                                              fontFamily: 'Inter, sans-serif',
                                              color: 'rgba(255, 255, 255, 0.72)',
                                            }}
                                          >
                                            {cardSubtitle}
                                          </p>
                                        )}
                                      </div>

                                      <div className="relative z-10 flex flex-col gap-2 w-full">
                                        <p
                                          className="m-0 uppercase"
                                          style={{ fontFamily: 'Inter, sans-serif' }}
                                        >
                                          <span
                                            className="text-[16px] font-medium leading-6 tracking-[-0.128px]"
                                            style={{ color: '#c0c0cc' }}
                                          >
                                            Bugs submitted:{' '}
                                          </span>
                                          <span className="text-[20px] font-medium leading-6 tracking-[-0.28px] text-white">
                                            {cardReportsSent}
                                          </span>
                                        </p>
                                        <p
                                          className="m-0 uppercase"
                                          style={{ fontFamily: 'Inter, sans-serif' }}
                                        >
                                          <span
                                            className="text-[16px] font-medium leading-6 tracking-[-0.128px]"
                                            style={{ color: '#c0c0cc' }}
                                          >
                                            Bugs accepted:{' '}
                                          </span>
                                          <span
                                            className="text-[20px] font-medium leading-6 tracking-[-0.28px]"
                                            style={{ color: '#1d9169' }}
                                          >
                                            {cardReportsAccepted}
                                          </span>
                                        </p>
                                      </div>

                                      {/* Spacer под визуал картинки on the background карточки — Figma 2321:10807 (aspect 296/270) */}
                                      <div
                                        className="relative z-10 w-full opacity-0 pointer-events-none"
                                        style={{ aspectRatio: '296 / 270' }}
                                        aria-hidden
                                      />

                                      <button
                                        type="button"
                                        onClick={() => router.push(`/bugbounty/${program.id}`)}
                                        className="relative z-10 w-full h-[56px] rounded-lg flex items-center justify-center px-6 text-[17px] font-semibold leading-6 tracking-[-0.204px] text-[#ebebf2] transition-colors hover:bg-[#2e2b32]"
                                        style={{
                                          fontFamily: 'Inter, sans-serif',
                                          backgroundColor: '#2f2f37',
                                        }}
                                      >
                                        Competition page
                                      </button>
                                    </div>
                                    </ProfileMobileActivityGlow>

                                    {program.id === 'core-platform' ? (
                                      /* Desktop CorePlatform card — Figma 2182:60768 (лупа) */
                                      <div className="hidden md:flex relative w-full flex-col items-start overflow-hidden rounded-lg px-10 py-[25px]">
                                        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
                                          <Image
                                            src={cardBg}
                                            alt=""
                                            fill
                                            className="object-cover"
                                            style={{ objectPosition: 'center top' }}
                                            sizes="1130px"
                                            priority={index === 0}
                                          />
                                        </div>
                                        <div className="relative z-10 flex w-full flex-col items-start justify-end pb-[32px]">
                                          <div className="flex flex-col items-start gap-[10px] w-full max-w-[calc(100%-240px)]">
                                            <h3
                                              className="m-0 text-[32px] font-medium leading-8 tracking-[-0.576px] text-white"
                                              style={{ fontFamily: 'Inter, sans-serif' }}
                                            >
                                              {cardTitle}
                                            </h3>
                                            <p
                                              className="m-0 text-[18px] font-medium leading-6 tracking-[-0.216px]"
                                              style={{
                                                fontFamily: 'Inter, sans-serif',
                                                color: 'rgba(255, 255, 255, 0.56)',
                                              }}
                                            >
                                              {cardSubtitle}
                                            </p>
                                          </div>

                                          <div className="mt-[33px] flex w-[277px] flex-col items-start gap-[33px]">
                                            <div className="flex flex-col items-start gap-4">
                                              <p
                                                className="m-0 uppercase whitespace-nowrap text-[22px] font-medium leading-6 tracking-[-0.308px]"
                                                style={{ fontFamily: 'Inter, sans-serif' }}
                                              >
                                                <span style={{ color: '#c0c0cc' }}>Bugs submitted: </span>
                                                <span className="text-white">{cardReportsSent}</span>
                                              </p>
                                              <p
                                                className="m-0 uppercase whitespace-nowrap text-[22px] font-medium leading-6 tracking-[-0.308px]"
                                                style={{ fontFamily: 'Inter, sans-serif' }}
                                              >
                                                <span style={{ color: '#c0c0cc' }}>Bugs accepted: </span>
                                                <span style={{ color: '#1d9169' }}>{cardReportsAccepted}</span>
                                              </p>
                                            </div>

                                            <button
                                              type="button"
                                              onClick={() => router.push(`/bugbounty/${program.id}`)}
                                              className="w-full rounded-lg flex items-center justify-center px-6 py-4 text-[17px] font-semibold leading-6 tracking-[-0.204px] text-[#ebebf2] transition-colors hover:bg-[#2e2b32]"
                                              style={{ fontFamily: 'Inter, sans-serif', backgroundColor: '#2f2f37' }}
                                            >
                                              Competition page
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    ) : (
                                      /* Desktop card (md+) — бывший дизайн CorePlatform, теперь для StrategyLab */
                                      <div className="hidden md:block relative w-full overflow-hidden rounded-lg px-4 sm:px-10 py-6 sm:py-[25px]">
                                        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
                                          <Image
                                            src={cardBg}
                                            alt=""
                                            fill
                                            className="object-cover"
                                            style={{ objectPosition: 'center top' }}
                                            sizes="1130px"
                                            priority={index === 0}
                                          />
                                        </div>
                                        <div className="relative z-10 w-full overflow-hidden sm:min-h-[224px] pb-8 sm:pb-[32px]">
                                          <div className="flex flex-col items-start w-full sm:max-w-[calc(100%-230px)]">
                                            <div className="flex flex-col gap-2.5 sm:gap-[10px]">
                                              <h3
                                                className={`${interTight.className} m-0 text-[20px] sm:text-[28px] font-medium leading-7 sm:leading-8 tracking-[-0.504px] text-white`}
                                              >
                                                {cardTitle}
                                              </h3>
                                              <p
                                                className="m-0 text-[14px] sm:text-[18px] font-medium leading-6 sm:leading-6 tracking-[-0.216px]"
                                                style={{ color: 'rgba(255, 255, 255, 0.56)' }}
                                              >
                                                {cardSubtitle}
                                              </p>
                                            </div>

                                            <div className="mt-6 sm:mt-[30px] flex w-full flex-col items-start gap-[30px]">
                                              <div className="flex flex-col items-start gap-4">
                                                <p
                                                  className="m-0 uppercase whitespace-nowrap text-[22px] font-medium leading-6 tracking-[-0.308px]"
                                                  style={{ fontFamily: 'Inter, sans-serif' }}
                                                >
                                                  <span style={{ color: '#c0c0cc' }}>Bugs submitted: </span>
                                                  <span className="text-white">{cardReportsSent}</span>
                                                </p>
                                                <p
                                                  className="m-0 uppercase whitespace-nowrap text-[22px] font-medium leading-6 tracking-[-0.308px]"
                                                  style={{ fontFamily: 'Inter, sans-serif' }}
                                                >
                                                  <span style={{ color: '#c0c0cc' }}>Bugs accepted: </span>
                                                  <span style={{ color: '#1d9169' }}>{cardReportsAccepted}</span>
                                                </p>
                                              </div>

                                              <button
                                                type="button"
                                                onClick={() => router.push(`/bugbounty/${program.id}`)}
                                                className="px-5 sm:px-8 py-3.5 sm:py-4 rounded-lg font-semibold text-[14px] sm:text-[17px] leading-6 tracking-[-0.204px] text-[#ebebf2] transition-colors hover:bg-[#2e2b32] w-full sm:w-auto min-h-[48px] sm:min-h-[52px] inline-flex items-center justify-center"
                                                style={{ backgroundColor: '#2f2f37' }}
                                              >
                                                Competition page
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                    {index < profileBugBountyProgramsToShow.length - 1 && (
                                      <div
                                        className="block w-full max-w-[336px] sm:max-w-none h-px mx-auto my-5 sm:my-0 sm:mt-14 md:mt-16"
                                        style={{
                                          background:
                                            'linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0.1) 100%)',
                                        }}
                                      />
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          ) : (
                            <div className={profileActivityEmptyClass}>
                              <p
                                className="text-[15px] sm:text-[18px] leading-6 tracking-[-0.216px] text-center m-0"
                                style={{ color: 'rgba(255, 255, 255, 0.56)' }}
                              >
                                Bug bounty programs coming soon
                              </p>
                              {!isViewingOtherProfile && (
                                <Link href="/bugbounty">
                                  <button
                                    type="button"
                                    className="px-8 sm:px-10 py-3.5 sm:py-4 rounded-lg font-semibold text-[14px] sm:text-[17px] leading-6 tracking-[-0.204px] text-[#ebebf2] transition-colors hover:bg-[#2e2b32] min-h-[52px] inline-flex items-center justify-center"
                                    style={{ backgroundColor: '#242127' }}
                                  >
                                    Go to bug bounty
                                  </button>
                                </Link>
                              )}
                            </div>
                          )}
                      </>
            </div>

          </div>
        </div>
      </section>

      {/* Participant dashboard — Mobile (Figma node 2960:21552). На десктопе скрыта. */}
      <section
        className={`w-full flex-col items-center gap-8 py-10 px-5 relative overflow-hidden ${
          hideMobileParticipantPanelBlock || hideProfileExtrasOutsideProfileTab ? 'hidden' : 'flex md:hidden'
        }`}
        style={{ backgroundColor: '#050505' }}
      >
        {/* Background glow — точь-exactly как on the rating (profile-leaderboard). Фикс. высота, to не уезжал при открытии окна событий */}
        <img
          src="/competitions/rating-glow.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute left-0 right-0 w-full object-cover object-left-top -scale-y-100"
          style={{
            mixBlendMode: 'lighten',
            opacity: 0.85,
            zIndex: 0,
            top: '160px',
            height: '560px',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,1) 60%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 30%, rgba(0,0,0,1) 60%, transparent 100%)',
          }}
          decoding="async"
        />
        <h2
          className={`${interTight.className} text-white text-center m-0 w-full text-[30px] font-normal leading-[1.1] tracking-[-0.6px] relative z-10`}
        >
          Participant dashboard
        </h2>

        {/* Mini-calendar */}
        <div
          className="w-full rounded-[8px] overflow-hidden relative z-10"
          style={{
            backgroundColor: '#151519',
            boxShadow: '0px 8.727px 26.182px 6.109px rgba(0, 0, 0, 0.4)',
          }}
        >
          {/* Month header */}
          <div className="flex items-center justify-between px-[26px] pt-[26px] pb-4">
            <h3 className="text-[15.3px] font-semibold text-[#ebebeb] tracking-[0.15px] m-0">
              {participantPanelMonthTitle}
            </h3>
            <div className="flex items-center gap-[26px] shrink-0">
              <button
                type="button"
                aria-label="Previous month"
                className="text-white/80 hover:text-white transition-colors"
                onClick={() => setParticipantPanelMonth((d) => subMonths(d, 1))}
              >
                <ChevronLeft className="w-[17px] h-[17px]" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                className="text-white/80 hover:text-white transition-colors"
                onClick={() => setParticipantPanelMonth((d) => addMonths(d, 1))}
              >
                <ChevronRight className="w-[17px] h-[17px]" />
              </button>
            </div>
          </div>

          {/* Separator */}
          <div className="mx-[26px] h-px" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }} />

          {/* Weekday row */}
          <div className="grid grid-cols-7 px-[26px] pt-5 pb-3" style={{ gap: '10px' }}>
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((wd) => (
              <div
                key={wd}
                className="text-center text-[10.9px] font-medium uppercase text-[#ebebeb] p-[4.4px]"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="flex flex-col px-[26px] pb-[26px]" style={{ gap: '17px' }}>
            {Array.from({ length: 6 }).map((_, weekIndex) => {
              const weekDays = participantPanelGridDays.slice(weekIndex * 7, weekIndex * 7 + 7)
              if (weekDays.every((d) => !isSameMonth(d, participantPanelMonth))) return null
              return (
                <div key={weekIndex} className="flex items-start justify-between">
                  {weekDays.map((day) => {
                    const inMonth = isSameMonth(day, participantPanelMonth)
                    const dayStart = startOfDay(day)
                    const isToday = isSameDay(dayStart, participantPanelToday)
                    const isSelected = isSameDay(dayStart, participantPanelSelected)
                    const dayEventCount = inMonth
                      ? (participantPanelDayCounts.get(format(day, 'yyyy-MM-dd')) ?? 0)
                      : 0
                    const dayStyle = getParticipantPanelDayCellStyle(inMonth, isSelected, isToday)
                    return (
                      <button
                        key={day.toISOString()}
                        type="button"
                        disabled={!inMonth}
                        aria-current={isToday ? 'date' : undefined}
                        onClick={() => {
                          if (!inMonth) return
                          setParticipantPanelSelected(dayStart)
                          if (dayEventCount > 0) setMobileEventsPanelOpen(true)
                        }}
                        className="relative flex items-center justify-center font-medium rounded-[5.2px] text-[15.3px] transition-colors"
                        style={{
                          width: '30.5px',
                          height: '30.5px',
                          ...dayStyle,
                          cursor: inMonth ? 'pointer' : 'default',
                        }}
                      >
                        {inMonth ? format(day, 'd') : ''}
                        {dayEventCount > 0 && (
                          <span
                            className="absolute -top-[3px] -right-[5px] min-w-[14px] h-[14px] px-[2px] flex items-center justify-center rounded-full text-[7.9px] font-semibold leading-none"
                            style={{
                              backgroundColor: isSelected ? '#ffffff' : '#7863f6',
                              color: isSelected ? '#6553c9' : '#ffffff',
                            }}
                          >
                            {dayEventCount > 9 ? '9+' : dayEventCount}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>

        {/* Events panel — opens after clicking a day with events */}
        {mobileEventsPanelOpen && participantUpcomingEvents.length > 0 && (
          <div
            className="w-full rounded-[8px] overflow-hidden relative z-10"
            style={{
              backgroundColor: '#151519',
              boxShadow: '0px 10px 30px 7px rgba(0, 0, 0, 0.4)',
            }}
          >
            <div className="px-5 pt-5 pb-4 flex items-center justify-between">
              <h3 className="text-[24px] font-medium text-white m-0 tracking-[-0.384px] leading-7">
                Your competitions
              </h3>
              <button
                type="button"
                aria-label="Close"
                className="text-white/40 hover:text-white/70 transition-colors p-1"
                onClick={() => setMobileEventsPanelOpen(false)}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            <div className="px-5 pb-5 flex flex-col gap-4">
              {participantUpcomingEvents.map((event) => {
                const icon = participantPanelIcon(event)
                return (
                  <div key={event.id}>
                    <p className="text-[17px] font-normal text-white mb-2 tracking-[-0.17px] leading-6">
                      {format(event.start, 'dd.MM.yyyy')}
                    </p>
                    <Link href={event.href} className="block no-underline">
                      <div
                        className="rounded-[8px] p-[10px] flex flex-col gap-[10px]"
                        style={{ backgroundColor: '#1e1e1f' }}
                      >
                        {/* Competition image */}
                        <div className="relative w-full rounded-[6px] overflow-hidden" style={{ height: '160px' }}>
                          <Image
                            src={icon.src}
                            alt={icon.alt}
                            fill
                            className="object-contain object-center"
                            style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}
                          />
                        </div>

                        {/* Title */}
                        <p className="text-[16px] font-medium text-white m-0 tracking-[-0.128px] leading-6">
                          {event.title}
                        </p>

                        {/* Subtitle */}
                        {event.subtitle && (
                          <p className="text-[14px] font-normal m-0 leading-5 tracking-[-0.14px]" style={{ color: 'rgba(255,255,255,0.56)' }}>
                            {event.subtitle}
                          </p>
                        )}

                        {/* End date — same format as desktop */}
                        {event.deadlines[0] && (
                          <p className="text-[13px] font-medium m-0 leading-5" style={{ color: 'rgba(255,255,255,0.72)' }}>
                            {formatParticipantEventDeadline(event.deadlines[0])}
                          </p>
                        )}
                      </div>
                    </Link>
                  </div>
                )
              })}
            </div>
          </div>
        )}

      </section>

      {/* Participant dashboard — Figma block-8 (node 2182:44713). На мобилке скрыта. */}
      <section
        className={`w-full flex-col items-center gap-10 py-10 sm:py-14 md:py-[60px] px-4 sm:px-10 ${
          hideProfileExtrasOutsideProfileTab ? 'hidden' : 'hidden md:flex'
        }`}
        style={{ backgroundColor: '#050505' }}
      >
        <h2
          className={`${interTight.className} text-white text-center m-0 w-full max-w-[1130px] text-[32px] sm:text-[44px] md:text-[52px] font-normal leading-[1.08] tracking-[-1.04px]`}
        >
          Participant dashboard
        </h2>

        <div className="w-full max-w-[1130px] flex flex-col lg:flex-row gap-10 lg:gap-[50px] items-start">
          {/* Left column — сессии (Figma 2182:44713) */}
          <div className="flex flex-col flex-1 min-w-0 gap-[27px]">
            {isLoadingCompetitions || isLoadingBugBounty ? (
              <div className="flex items-center gap-2 py-8">
                <Loader2 className="w-5 h-5 animate-spin text-white/50" />
                <span className="text-[14px] text-white/50">Loading…</span>
              </div>
            ) : nearestParticipantSession ? (
              <>
                <ParticipantSessionCard
                  label="Next session"
                  event={nearestParticipantSession}
                />

                <div
                  className="w-full h-px"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.08) 100%)',
                  }}
                />

                {nextParticipantSession ? (
                  <ParticipantSessionCard
                    label="Following session"
                    event={nextParticipantSession}
                  />
                ) : (
                  <div className="flex gap-5 sm:gap-[27px] items-start">
                    <div className="shrink-0 w-[100px] sm:w-[100px] md:w-[155px] h-[150px] sm:h-[167px] hidden sm:block" />
                    <div className="flex flex-col gap-2 min-w-0 flex-1">
                      <p
                        className="text-[14px] sm:text-[18px] font-medium leading-7 tracking-[-0.288px] uppercase m-0"
                        style={{ color: '#6f6f7c' }}
                      >
                        Following session
                      </p>
                      <p
                        className={`${interTight.className} text-[18px] sm:text-[24px] font-medium leading-8 tracking-[-0.432px] text-white m-0`}
                      >
                        {isViewingOtherProfile
                          ? 'This user has no more upcoming events'
                          : 'You have no more upcoming events'}
                      </p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <p
                  className="text-[14px] sm:text-[18px] font-medium leading-7 tracking-[-0.288px] uppercase m-0"
                  style={{ color: '#6f6f7c' }}
                >
                  Upcoming events
                </p>
                <p className="text-[18px] sm:text-[24px] font-medium leading-8 tracking-[-0.432px] text-white m-0">
                  {isViewingOtherProfile
                    ? 'This user has no upcoming events'
                    : 'You have no upcoming events'}
                </p>
                {!isViewingOtherProfile && (
                  <p
                    className="text-[14px] sm:text-[16px] leading-6 tracking-[-0.128px] m-0 mt-1"
                    style={{ color: 'rgba(255, 255, 255, 0.4)' }}
                  >
                    When you join a competition or bug bounty,<br />
                    your sessions will appear here
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right column — Calendar */}
          <div className="w-full lg:w-[385px] shrink-0 relative">
            {desktopEventsPanelOpen && selectedDayParticipantEvents.length > 0 && (
              <>
                <div
                  className="fixed inset-0 z-[100] bg-black/75"
                  onClick={() => setDesktopEventsPanelOpen(false)}
                  aria-hidden
                />
                <div
                  className="absolute right-full mr-4 top-0 z-[101] w-[434px] rounded-[8px] overflow-hidden max-h-[620px] overflow-y-auto"
                  style={{ backgroundColor: '#151519' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-6 pt-5">
                    <div className="flex items-center justify-between mb-6">
                      <h3
                        className="text-[24px] font-medium tracking-[-0.384px] leading-7 text-white m-0"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        {format(participantPanelSelected, 'dd.MM.yyyy')}
                      </h3>
                      <button
                        type="button"
                        aria-label="Close"
                        className="p-2 transition-opacity hover:opacity-70 text-white"
                        onClick={() => setDesktopEventsPanelOpen(false)}
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <p
                      className="text-[17px] font-normal leading-6 tracking-[-0.17px] mb-3 text-white m-0"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      Your competitions ({selectedDayParticipantEvents.length})
                    </p>

                    <div className="flex flex-col gap-3">
                      {selectedDayParticipantEvents.map((event) => {
                        const icon = participantPanelIcon(event)
                        const cardImage =
                          event.kind === 'competition'
                            ? event.cardImageSrc
                            : icon.src
                        const hasImage = Boolean(cardImage)

                        return (
                          <Link
                            key={event.id}
                            href={event.href}
                            onClick={() => setDesktopEventsPanelOpen(false)}
                            className="block rounded-[8px] overflow-hidden transition-opacity hover:opacity-90 no-underline"
                            style={{ backgroundColor: '#1e1e1f' }}
                          >
                            {hasImage ? (
                              <div className="p-[10px] flex flex-col gap-[10px]">
                                <p
                                  className="text-[17px] font-normal leading-6 tracking-[-0.17px] text-white m-0"
                                  style={{ fontFamily: 'Inter, sans-serif' }}
                                >
                                  {event.title}
                                </p>
                                <div className="relative w-full h-[266px] rounded-[4px] overflow-hidden">
                                  {event.kind === 'competition' && event.cardImageSrc ? (
                                    <CompetitionAdjustedImage
                                      src={event.cardImageSrc}
                                      slot="profileDesktop"
                                      adjustments={event.imageAdjustments}
                                      className="absolute inset-0 h-full w-full"
                                    />
                                  ) : (
                                    <Image
                                      src={icon.src}
                                      alt={icon.alt}
                                      fill
                                      className="object-contain object-center"
                                      style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}
                                    />
                                  )}
                                </div>
                                {event.subtitle ? (
                                  <p
                                    className="text-[14px] font-normal leading-5 tracking-[-0.14px] m-0"
                                    style={{
                                      color: 'rgba(255, 255, 255, 0.56)',
                                      fontFamily: 'Inter, sans-serif',
                                    }}
                                  >
                                    {event.subtitle}
                                  </p>
                                ) : null}
                                {event.deadlines[0] ? (
                                  <p
                                    className="text-[13px] font-medium leading-5 m-0"
                                    style={{
                                      color: 'rgba(255, 255, 255, 0.72)',
                                      fontFamily: 'Inter, sans-serif',
                                    }}
                                  >
                                    {formatParticipantEventDeadline(event.deadlines[0])}
                                  </p>
                                ) : null}
                              </div>
                            ) : (
                              <div className="px-[15px] py-2">
                                <p
                                  className="text-[16px] font-normal leading-6 tracking-[-0.128px] text-white m-0"
                                  style={{ fontFamily: 'Inter, sans-serif' }}
                                >
                                  {event.title}
                                </p>
                                {event.subtitle ? (
                                  <p
                                    className="text-[14px] font-normal leading-5 tracking-[-0.14px] mt-2 m-0"
                                    style={{
                                      color: 'rgba(255, 255, 255, 0.56)',
                                      fontFamily: 'Inter, sans-serif',
                                    }}
                                  >
                                    {event.subtitle}
                                  </p>
                                ) : null}
                                {event.deadlines[0] ? (
                                  <p
                                    className="text-[12px] font-normal leading-4 mt-1.5 m-0 truncate"
                                    style={{
                                      color: 'rgba(255, 255, 255, 0.72)',
                                      fontFamily: 'Inter, sans-serif',
                                    }}
                                  >
                                    {formatParticipantEventDeadline(event.deadlines[0])}
                                  </p>
                                ) : null}
                              </div>
                            )}
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}

          <div
            className={`w-full rounded-lg overflow-hidden relative${desktopEventsPanelOpen ? ' z-[101]' : ''}`}
            style={{
              backgroundColor: '#151519',
              boxShadow: '0px 10px 30px 7px rgba(0, 0, 0, 0.4)',
            }}
          >
            {/* Month header */}
            <div className="flex items-center justify-between px-[30px] pt-[30px] pb-4">
              <h3
                className="text-[16px] sm:text-[17.5px] font-semibold text-[#ebebeb] tracking-[0.175px] m-0 text-left"
              >
                {participantPanelMonthTitle}
              </h3>
              <div className="flex items-center gap-[30px] shrink-0">
                <button
                  type="button"
                  aria-label="Previous month"
                  className="text-white/80 hover:text-white transition-colors"
                  onClick={() => setParticipantPanelMonth((d) => subMonths(d, 1))}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  className="text-white/80 hover:text-white transition-colors"
                  onClick={() => setParticipantPanelMonth((d) => addMonths(d, 1))}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Separator line */}
            <div className="mx-[30px] h-px" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-3 px-[30px] pt-5 pb-3">
              {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((wd) => (
                <div
                  key={wd}
                  className="text-center text-[11px] sm:text-[12.5px] font-medium uppercase text-[#ebebeb] p-[5px]"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Days grid */}
            <div className="flex flex-col gap-5 px-[30px] pb-[30px]">
              {Array.from({ length: 6 }).map((_, weekIndex) => {
                const weekDays = participantPanelGridDays.slice(weekIndex * 7, weekIndex * 7 + 7)
                if (weekDays.every((d) => !isSameMonth(d, participantPanelMonth))) return null
                return (
                  <div key={weekIndex} className="flex items-start justify-between">
                    {weekDays.map((day) => {
                      const inMonth = isSameMonth(day, participantPanelMonth)
                      const dayStart = startOfDay(day)
                      const isToday = isSameDay(dayStart, participantPanelToday)
                      const isSelected = isSameDay(dayStart, participantPanelSelected)
                      const dayEventCount = inMonth
                        ? participantPanelDayCounts.get(format(day, 'yyyy-MM-dd')) ?? 0
                        : 0
                      const dayStyle = getParticipantPanelDayCellStyle(inMonth, isSelected, isToday)
                      return (
                        <button
                          key={day.toISOString()}
                          type="button"
                          disabled={!inMonth}
                          aria-current={isToday ? 'date' : undefined}
                          onClick={() => {
                            if (!inMonth) return
                            setParticipantPanelSelected(dayStart)
                            setDesktopEventsPanelOpen(dayEventCount > 0)
                          }}
                          className={`relative size-[35px] rounded-[6px] text-[16px] sm:text-[18px] font-medium flex items-center justify-center transition-colors ${
                            !inMonth ? 'cursor-default opacity-0' : 'cursor-pointer'
                          }`}
                          style={dayStyle}
                        >
                          {inMonth ? format(day, 'd') : ''}
                          {dayEventCount > 0 && (
                            <span
                              className="absolute -top-[3px] -right-[5px] min-w-[14px] h-[14px] px-0.5 flex items-center justify-center rounded-full text-[9px] font-semibold leading-none transition-colors"
                              style={{
                                backgroundColor: isSelected ? '#ffffff' : '#7863f6',
                                color: isSelected ? '#6553c9' : '#ffffff',
                              }}
                            >
                              {dayEventCount > 9 ? '9+' : dayEventCount}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
          </div>
        </div>
      </section>

      <div
        className={`-mt-3 sm:-mt-5 w-screen ${hideProfileExtrasOutsideProfileTab ? 'hidden' : ''}`}
      >
        <ProfileLeaderboard />
      </div>

      {/* Модальное окно настроек профиля - только для своего профиля */}
      {isEditProfileModalOpen && profile && !isViewingOtherProfile && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(6px)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsEditProfileModalOpen(false)
            }
          }}
        >
          <div
            className="flex overflow-hidden"
            style={{
              backgroundColor: '#151519',
              borderRadius: '8px',
              width: '1024px',
              height: '864px',
              maxHeight: '90vh',
              maxWidth: '95vw',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Левая панель навигации */}
            <div
              className="flex flex-col shrink-0"
              style={{
                width: '256px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
              }}
            >
              {/* Кнопка закрытия */}
              <div className="p-6">
                <button
                  onClick={() => setIsEditProfileModalOpen(false)}
                  className="w-9 h-9 flex items-center justify-center rounded-full transition-colors hover:bg-white/10"
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                >
                  <X className="w-5 h-5" style={{ color: '#FFF' }} />
                </button>
              </div>

              {/* Навигация */}
              <div className="flex flex-col gap-1 px-4 pt-2">
                <button
                  onClick={() => setActiveSettingsTab('account')}
                  className="flex items-center gap-3 h-11 px-4 rounded-[14px] transition-colors"
                  style={{
                    backgroundColor: activeSettingsTab === 'account' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <User className="w-[18px] h-[18px]" style={{ color: activeSettingsTab === 'account' ? '#FFF' : '#6f6f7c' }} />
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: activeSettingsTab === 'account' ? '#FFF' : '#6f6f7c',
                      letterSpacing: '-0.15px',
                    }}
                  >
                    Account
                  </span>
                </button>
                {DESKTOP_SETTINGS_SHOW_NOTIFICATIONS && (
                <button
                  onClick={() => setActiveSettingsTab('notifications')}
                  className="flex items-center gap-3 h-11 px-4 rounded-[14px] transition-colors"
                  style={{
                    backgroundColor: activeSettingsTab === 'notifications' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <Bell className="w-[18px] h-[18px]" style={{ color: activeSettingsTab === 'notifications' ? '#FFF' : '#6f6f7c' }} />
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: activeSettingsTab === 'notifications' ? '#FFF' : '#6f6f7c',
                      letterSpacing: '-0.15px',
                    }}
                  >
                    Notifications
                  </span>
                </button>
                )}
                <button
                  onClick={() => setActiveSettingsTab('security')}
                  className="flex items-center gap-3 h-11 px-4 rounded-[14px] transition-colors"
                  style={{
                    backgroundColor: activeSettingsTab === 'security' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <Shield className="w-[18px] h-[18px]" style={{ color: activeSettingsTab === 'security' ? '#FFF' : '#6f6f7c' }} />
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: activeSettingsTab === 'security' ? '#FFF' : '#6f6f7c',
                      letterSpacing: '-0.15px',
                    }}
                  >
                    Security
                  </span>
                </button>
              </div>
            </div>

            {/* Правая панель с контентом */}
            <div className="flex-1 overflow-y-auto p-8">
              {activeSettingsTab === 'account' && (
              <div className="flex flex-col gap-6">
                {/* Заголовок */}
                <h2
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '20px',
                    fontWeight: 500,
                    color: '#FFF',
                    letterSpacing: '-0.45px',
                    lineHeight: '28px',
                    margin: 0,
                  }}
                >
                  Account
                </h2>

                {/* Блок аватара */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-14 h-14 rounded-lg overflow-hidden flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                    >
                      {profile.avatar ? (
                        <img
                          src={profile.avatar}
                          alt={profileDisplayName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-7 h-7" style={{ color: '#71717a' }} />
                      )}
                    </div>
                    <div className="flex flex-col">
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '16px',
                          fontWeight: 500,
                          color: '#FFF',
                          letterSpacing: '-0.31px',
                          lineHeight: '24px',
                        }}
                      >
                        {profileDisplayName}
                      </span>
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
                        @{profile.username}
                      </span>
                    </div>
                  </div>
                  <label
                    className="px-4 py-2.5 rounded-lg cursor-pointer transition-colors hover:bg-[#2a2a2e]"
                    style={{
                      backgroundColor: '#242426',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: '#FFF',
                      letterSpacing: '-0.06px',
                    }}
                  >
                    Change avatar
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        const formData = new FormData()
                        formData.append('avatar', file)
                        try {
                          const response = await fetch('/api/profile/avatar', {
                            method: 'POST',
                            body: formData,
                          })
                          if (response.ok) {
                            const data = await response.json()
                            setProfile({ ...profile, avatar: data.avatarUrl })
                            await update()
                          }
                        } catch (error) {
                          console.error('Error uploading avatar:', error)
                        }
                      }}
                    />
                  </label>
                </div>

                {/* Разделитель */}
                <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.05)' }} />

                {/* Full name */}
                <div className="flex items-center justify-between py-2">
                  {editingField === 'name' ? (
                    <div className="flex-1 flex items-center gap-3">
                      <div className="flex flex-col gap-1 flex-1">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#71717a',
                            letterSpacing: '-0.15px',
                            lineHeight: '20px',
                          }}
                        >
                          Full name
                        </span>
                        <input
                          type="text"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          autoFocus
                          className="w-full px-3 py-2 rounded-lg outline-none"
                          style={{
                            backgroundColor: 'rgba(79, 79, 89, 0.26)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '16px',
                            color: '#FFF',
                          }}
                          onKeyDown={async (e) => {
                            if (e.key === 'Enter' && editingValue.trim()) {
                              setIsSavingField(true)
                              try {
                                await handleSaveProfile({ ...profile, name: editingValue.trim() }, false)
                                setEditingField(null)
                                setEditingValue('')
                              } catch (err) {
                                console.error('Error saving name:', err)
                              } finally {
                                setIsSavingField(false)
                              }
                            }
                            if (e.key === 'Escape') {
                              setEditingField(null)
                              setEditingValue('')
                            }
                          }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingField(null)
                            setEditingValue('')
                          }}
                          className="px-3 py-2 rounded-lg transition-colors hover:bg-white/10"
                          style={{
                            backgroundColor: 'transparent',
                            border: '1px solid #6f6f7c',
                            cursor: 'pointer',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            color: '#a1a1aa',
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isSavingField || !editingValue.trim()}
                          onClick={async (e) => {
                            e.stopPropagation()
                            if (editingValue.trim()) {
                              setIsSavingField(true)
                              try {
                                await handleSaveProfile({ ...profile, name: editingValue.trim() }, false)
                                setEditingField(null)
                                setEditingValue('')
                              } catch (err) {
                                console.error('Error saving name:', err)
                              } finally {
                                setIsSavingField(false)
                              }
                            }
                          }}
                          className="px-3 py-2 rounded-lg transition-colors hover:bg-[#2a2a2e]"
                          style={{
                            backgroundColor: '#242426',
                            border: 'none',
                            cursor: isSavingField ? 'not-allowed' : 'pointer',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#FFF',
                            opacity: isSavingField ? 0.7 : 1,
                          }}
                        >
                          {isSavingField ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col gap-1">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#71717a',
                            letterSpacing: '-0.15px',
                            lineHeight: '20px',
                          }}
                        >
                          Full name
                        </span>
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '16px',
                            fontWeight: 400,
                            color: '#FFF',
                            letterSpacing: '-0.31px',
                            lineHeight: '24px',
                          }}
                        >
                          {profile.name}
                        </span>
                      </div>
                      <button
                        className="px-4 py-2.5 rounded-lg transition-colors hover:bg-[#2a2a2e]"
                        style={{
                          backgroundColor: '#242426',
                          border: 'none',
                          cursor: 'pointer',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 500,
                          color: '#FFF',
                          letterSpacing: '-0.06px',
                        }}
                        onClick={() => {
                          setEditingField('name')
                          setEditingValue(profile.name ?? '')
                        }}
                      >
                        Change
                      </button>
                    </>
                  )}
                </div>

                {/* Nickname */}
                <div className="flex items-center justify-between py-2">
                  {editingField === 'username' ? (
                    <div className="flex-1 flex items-center gap-3">
                      <div className="flex flex-col gap-1 flex-1">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#71717a',
                            letterSpacing: '-0.15px',
                            lineHeight: '20px',
                          }}
                        >
                          Nickname
                        </span>
                        <input
                          type="text"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          autoFocus
                          className="w-full px-3 py-2 rounded-lg outline-none"
                          style={{
                            backgroundColor: 'rgba(79, 79, 89, 0.26)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '16px',
                            color: '#FFF',
                          }}
                          onKeyDown={async (e) => {
                            if (e.key === 'Enter' && editingValue.trim()) {
                              setIsSavingField(true)
                              try {
                                await handleSaveProfile({ ...profile, username: editingValue.trim() }, false)
                                setEditingField(null)
                                setEditingValue('')
                              } catch (err) {
                                console.error('Error saving username:', err)
                              } finally {
                                setIsSavingField(false)
                              }
                            }
                            if (e.key === 'Escape') {
                              setEditingField(null)
                              setEditingValue('')
                            }
                          }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingField(null)
                            setEditingValue('')
                          }}
                          className="px-3 py-2 rounded-lg transition-colors hover:bg-white/10"
                          style={{
                            backgroundColor: 'transparent',
                            border: '1px solid #6f6f7c',
                            cursor: 'pointer',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            color: '#a1a1aa',
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isSavingField || !editingValue.trim()}
                          onClick={async (e) => {
                            e.stopPropagation()
                            if (editingValue.trim()) {
                              setIsSavingField(true)
                              try {
                                await handleSaveProfile({ ...profile, username: editingValue.trim() }, false)
                                setEditingField(null)
                                setEditingValue('')
                              } catch (err) {
                                console.error('Error saving username:', err)
                              } finally {
                                setIsSavingField(false)
                              }
                            }
                          }}
                          className="px-3 py-2 rounded-lg transition-colors hover:bg-[#2a2a2e]"
                          style={{
                            backgroundColor: '#242426',
                            border: 'none',
                            cursor: isSavingField ? 'not-allowed' : 'pointer',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#FFF',
                            opacity: isSavingField ? 0.7 : 1,
                          }}
                        >
                          {isSavingField ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col gap-1">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#71717a',
                            letterSpacing: '-0.15px',
                            lineHeight: '20px',
                          }}
                        >
                          Nickname
                        </span>
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '16px',
                            fontWeight: 400,
                            color: '#FFF',
                            letterSpacing: '-0.31px',
                            lineHeight: '24px',
                          }}
                        >
                          {profile.username}
                        </span>
                      </div>
                      <button
                        className="px-4 py-2.5 rounded-lg transition-colors hover:bg-[#2a2a2e]"
                        style={{
                          backgroundColor: '#242426',
                          border: 'none',
                          cursor: 'pointer',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 500,
                          color: '#FFF',
                          letterSpacing: '-0.06px',
                        }}
                        onClick={() => {
                          setEditingField('username')
                          setEditingValue(profile.username || '')
                        }}
                      >
                        Change nickname
                      </button>
                    </>
                  )}
                </div>

                {/* Email */}
                <div className="flex items-center justify-between py-2">
                  {editingField === 'email' ? (
                    <div className="flex-1 flex items-center gap-3">
                      <div className="flex flex-col gap-1 flex-1">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#71717a',
                            letterSpacing: '-0.15px',
                            lineHeight: '20px',
                          }}
                        >
                          Email
                        </span>
                        <input
                          type="email"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          autoFocus
                          className="w-full px-3 py-2 rounded-lg outline-none"
                          style={{
                            backgroundColor: 'rgba(79, 79, 89, 0.26)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '16px',
                            color: '#FFF',
                          }}
                          onKeyDown={async (e) => {
                            if (e.key === 'Enter' && editingValue.trim()) {
                              setIsSavingField(true)
                              try {
                                await handleSaveProfile({ ...profile, email: editingValue.trim() } as any, false)
                                setEditingField(null)
                                setEditingValue('')
                              } catch (err) {
                                console.error('Error saving email:', err)
                              } finally {
                                setIsSavingField(false)
                              }
                            }
                            if (e.key === 'Escape') {
                              setEditingField(null)
                              setEditingValue('')
                            }
                          }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingField(null)
                            setEditingValue('')
                          }}
                          className="px-3 py-2 rounded-lg transition-colors hover:bg-white/10"
                          style={{
                            backgroundColor: 'transparent',
                            border: '1px solid #6f6f7c',
                            cursor: 'pointer',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            color: '#a1a1aa',
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isSavingField || !editingValue.trim()}
                          onClick={async (e) => {
                            e.stopPropagation()
                            if (editingValue.trim()) {
                              setIsSavingField(true)
                              try {
                                await handleSaveProfile({ ...profile, email: editingValue.trim() } as any, false)
                                setEditingField(null)
                                setEditingValue('')
                              } catch (err) {
                                console.error('Error saving email:', err)
                              } finally {
                                setIsSavingField(false)
                              }
                            }
                          }}
                          className="px-3 py-2 rounded-lg transition-colors hover:bg-[#2a2a2e]"
                          style={{
                            backgroundColor: '#242426',
                            border: 'none',
                            cursor: isSavingField ? 'not-allowed' : 'pointer',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#FFF',
                            opacity: isSavingField ? 0.7 : 1,
                          }}
                        >
                          {isSavingField ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col gap-1">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: '#71717a',
                            letterSpacing: '-0.15px',
                            lineHeight: '20px',
                          }}
                        >
                          Email
                        </span>
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '16px',
                            fontWeight: 400,
                            color: '#FFF',
                            letterSpacing: '-0.31px',
                            lineHeight: '24px',
                          }}
                        >
                          {profile.email}
                        </span>
                      </div>
                      <button
                        className="w-11 h-[30px] flex items-center justify-center rounded-lg transition-colors hover:bg-[#3a3a3e]"
                        style={{
                          backgroundColor: 'transparent',
                          border: '1px solid #6f6f7c',
                          cursor: 'pointer',
                        }}
                        onClick={() => {
                          setEditingField('email')
                          setEditingValue(profile.email || '')
                        }}
                      >
                        <Pencil className="w-4 h-4" style={{ color: '#6f6f7c' }} />
                      </button>
                    </>
                  )}
                </div>

                {/* Разделитель */}
                <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.05)' }} />

                {/* Profile privacy */}
                {DESKTOP_SETTINGS_SHOW_PRIVACY && (
                <div className="flex flex-col gap-3 pt-2">
                  <h3
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '20px',
                      fontWeight: 500,
                      color: '#FFF',
                      letterSpacing: '-0.45px',
                      lineHeight: '28px',
                      margin: 0,
                    }}
                  >
                    Profile privacy
                  </h3>
                  <div className="relative">
                    {/* Активная опция / кнопка dropdown */}
                    <button
                      onClick={() => setIsPrivacyDropdownOpen(!isPrivacyDropdownOpen)}
                      className="w-full flex items-center justify-between px-4 h-[46px] rounded-lg transition-colors"
                      style={{ 
                        backgroundColor: 'rgba(79, 79, 89, 0.26)',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 400,
                          color: '#f4f4f5',
                          letterSpacing: '-0.15px',
                        }}
                      >
                        {privacySetting === 'public' && 'Public'}
                        {privacySetting === 'friends' && 'Friends'}
                        {privacySetting === 'private' && 'Private'}
                      </span>
                      <svg 
                        width="16" 
                        height="16" 
                        viewBox="0 0 16 16" 
                        fill="none"
                        style={{
                          transform: isPrivacyDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                        }}
                      >
                        <path d="M4 6L8 10L12 6" stroke="#71717a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>

                    {/* Dropdown список */}
                    {isPrivacyDropdownOpen && (
                      <div
                        className="absolute top-[50px] left-0 w-full rounded-lg overflow-hidden z-10"
                        style={{
                          backgroundColor: '#242426',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        <button
                          onClick={() => {
                            setPrivacySetting('public')
                            setIsPrivacyDropdownOpen(false)
                          }}
                          className="w-full flex items-center justify-between px-4 h-[44px] transition-colors hover:bg-white/5"
                          style={{
                            backgroundColor: privacySetting === 'public' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 400,
                              color: privacySetting === 'public' ? '#FFF' : '#a1a1aa',
                              letterSpacing: '-0.15px',
                            }}
                          >
                            Public
                          </span>
                          {privacySetting === 'public' && (
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                              <path d="M13.3333 4L6 11.3333L2.66667 8" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </button>

                        <button
                          onClick={() => {
                            setPrivacySetting('friends')
                            setIsPrivacyDropdownOpen(false)
                          }}
                          className="w-full flex items-center justify-between px-4 h-[44px] transition-colors hover:bg-white/5"
                          style={{
                            backgroundColor: privacySetting === 'friends' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 400,
                              color: privacySetting === 'friends' ? '#FFF' : '#a1a1aa',
                              letterSpacing: '-0.15px',
                            }}
                          >
                            Friends
                          </span>
                          {privacySetting === 'friends' && (
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                              <path d="M13.3333 4L6 11.3333L2.66667 8" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </button>

                        <button
                          onClick={() => {
                            setPrivacySetting('private')
                            setIsPrivacyDropdownOpen(false)
                          }}
                          className="w-full flex items-center justify-between px-4 h-[44px] transition-colors hover:bg-white/5"
                          style={{
                            backgroundColor: privacySetting === 'private' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 400,
                              color: privacySetting === 'private' ? '#FFF' : '#a1a1aa',
                              letterSpacing: '-0.15px',
                            }}
                          >
                            Private
                          </span>
                          {privacySetting === 'private' && (
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                              <path d="M13.3333 4L6 11.3333L2.66667 8" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                )}

                {/* Help */}
                <h3
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '20px',
                    fontWeight: 500,
                    color: '#FFF',
                    letterSpacing: '-0.45px',
                    lineHeight: '28px',
                    margin: 0,
                    paddingTop: '8px',
                  }}
                >
                  Help
                </h3>

                {/* Support */}
                <div className="flex items-center justify-between py-2">
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '16px',
                      fontWeight: 400,
                      color: '#FFF',
                      letterSpacing: '-0.31px',
                      lineHeight: '24px',
                    }}
                  >
                    Support
                  </span>
                  <button
                    type="button"
                    onClick={openFeedbackEmail}
                    className="px-4 py-2.5 rounded-lg transition-colors hover:bg-[#2a2a2e]"
                    style={{
                      backgroundColor: '#242426',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: '#FFF',
                      letterSpacing: '-0.06px',
                    }}
                  >
                    Feedback
                  </button>
                </div>

                {/* Delete account */}
                <div className="flex items-center justify-between py-2">
                  <div className="flex flex-col">
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '16px',
                        fontWeight: 400,
                        color: '#FFF',
                        letterSpacing: '-0.31px',
                        lineHeight: '24px',
                      }}
                    >
                      Delete account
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
                      Deactivate sign-in. Email and phone will be kept for newsletters
                    </span>
                  </div>
                  {!showDeleteConfirm ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteAccountError(null)
                        setShowDeleteConfirm(true)
                      }}
                      className="px-4 py-2 rounded-[10px] transition-colors hover:bg-[rgba(251,44,54,0.1)]"
                      style={{
                        backgroundColor: 'rgba(251, 44, 54, 0.05)',
                        border: '1px solid rgba(251, 44, 54, 0.2)',
                        cursor: 'pointer',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 400,
                        color: '#ec4899',
                        letterSpacing: '-0.15px',
                      }}
                    >
                      Delete
                    </button>
                  ) : (
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleDeactivateAccount}
                          disabled={isDeletingAccount}
                          className="px-4 py-2 rounded-lg"
                          style={{
                            backgroundColor: '#ef4444',
                            color: '#FFF',
                            fontSize: '14px',
                            fontWeight: 500,
                            border: 'none',
                            cursor: isDeletingAccount ? 'wait' : 'pointer',
                          }}
                        >
                          {isDeletingAccount ? '...' : 'Yes'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowDeleteConfirm(false)
                            setDeleteAccountError(null)
                          }}
                          className="px-4 py-2 rounded-lg"
                          style={{
                            backgroundColor: 'rgba(255,255,255,0.1)',
                            color: '#FFF',
                            fontSize: '14px',
                            fontWeight: 500,
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          No
                        </button>
                      </div>
                      {deleteAccountError && (
                        <span
                          className="text-[12px] text-right max-w-[240px]"
                          style={{ fontFamily: 'Inter, sans-serif', color: '#f87171' }}
                        >
                          {deleteAccountError}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
              )}

              {DESKTOP_SETTINGS_SHOW_NOTIFICATIONS && activeSettingsTab === 'notifications' && (
              <div className="flex flex-col gap-6">
                {/* Заголовок */}
                <h2
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '20px',
                    fontWeight: 500,
                    color: '#FFF',
                    letterSpacing: '-0.45px',
                    lineHeight: '28px',
                    margin: 0,
                  }}
                >
                  Notifications
                </h2>

                {/* Settings уведомлений */}
                <div className="flex flex-col gap-6">
                  {/* Promotional emails */}
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '16px',
                          fontWeight: 500,
                          color: '#FFF',
                          letterSpacing: '-0.31px',
                          lineHeight: '24px',
                        }}
                      >
                        Promotional emails
                      </span>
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
                        Receive emails about new competitions, features, and more.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotificationSettings(prev => ({ ...prev, promotionalEmails: !prev.promotionalEmails }))}
                      className="relative shrink-0 rounded-full transition-colors"
                      style={{
                        width: '40px',
                        height: '24px',
                        backgroundColor: notificationSettings.promotionalEmails ? '#6553c9' : '#373740',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                      }}
                    >
                      <div
                        className="rounded-full bg-white shadow-sm transition-transform"
                        style={{
                          width: '16px',
                          height: '16px',
                          transform: notificationSettings.promotionalEmails ? 'translateX(16px)' : 'translateX(0)',
                        }}
                      />
                    </button>
                  </div>

                  {/* Social media updates */}
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '16px',
                          fontWeight: 500,
                          color: '#FFF',
                          letterSpacing: '-0.31px',
                          lineHeight: '24px',
                        }}
                      >
                        Social media updates
                      </span>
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
                        Get notified when someone follows you or likes your post.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotificationSettings(prev => ({ ...prev, socialUpdates: !prev.socialUpdates }))}
                      className="relative shrink-0 rounded-full transition-colors"
                      style={{
                        width: '40px',
                        height: '24px',
                        backgroundColor: notificationSettings.socialUpdates ? '#6553c9' : '#373740',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                      }}
                    >
                      <div
                        className="rounded-full bg-white shadow-sm transition-transform"
                        style={{
                          width: '16px',
                          height: '16px',
                          transform: notificationSettings.socialUpdates ? 'translateX(16px)' : 'translateX(0)',
                        }}
                      />
                    </button>
                  </div>

                  {/* Security warnings */}
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '16px',
                          fontWeight: 500,
                          color: '#FFF',
                          letterSpacing: '-0.31px',
                          lineHeight: '24px',
                        }}
                      >
                        Security warnings
                      </span>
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
                        Receive emails about your account security.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotificationSettings(prev => ({ ...prev, securityAlerts: !prev.securityAlerts }))}
                      className="relative shrink-0 rounded-full transition-colors"
                      style={{
                        width: '40px',
                        height: '24px',
                        backgroundColor: notificationSettings.securityAlerts ? '#6553c9' : '#373740',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                      }}
                    >
                      <div
                        className="rounded-full bg-white shadow-sm transition-transform"
                        style={{
                          width: '16px',
                          height: '16px',
                          transform: notificationSettings.securityAlerts ? 'translateX(16px)' : 'translateX(0)',
                        }}
                      />
                    </button>
                  </div>

                  {/* Project activity */}
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '16px',
                          fontWeight: 500,
                          color: '#FFF',
                          letterSpacing: '-0.31px',
                          lineHeight: '24px',
                        }}
                      >
                        Project activity
                      </span>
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
                        When there are comments on your shared projects.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotificationSettings(prev => ({ ...prev, projectActivity: !prev.projectActivity }))}
                      className="relative shrink-0 rounded-full transition-colors"
                      style={{
                        width: '40px',
                        height: '24px',
                        backgroundColor: notificationSettings.projectActivity ? '#6553c9' : '#373740',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                      }}
                    >
                      <div
                        className="rounded-full bg-white shadow-sm transition-transform"
                        style={{
                          width: '16px',
                          height: '16px',
                          transform: notificationSettings.projectActivity ? 'translateX(16px)' : 'translateX(0)',
                        }}
                      />
                    </button>
                  </div>
                </div>
              </div>
              )}

              {activeSettingsTab === 'security' && (
              <div className="flex flex-col gap-6">
                {/* Заголовок */}
                <h2
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '20px',
                    fontWeight: 500,
                    color: '#FFF',
                    letterSpacing: '-0.45px',
                    lineHeight: '28px',
                    margin: 0,
                  }}
                >
                  Security
                </h2>

                {/* Settings безопасности */}
                <div className="flex flex-col gap-6 rounded-[14px]">
                  {/* Password */}
                  <div className="flex flex-col gap-5">
                    <div className="flex items-start gap-4">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'rgba(97, 95, 255, 0.1)' }}
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                          <path d="M19 11H5C3.89543 11 3 11.8954 3 13V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V13C21 11.8954 20.1046 11 19 11Z" stroke="#615FFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="#615FFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <div className="flex-1 flex flex-col gap-0.5">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '20px',
                            fontWeight: 500,
                            color: '#FFF',
                            letterSpacing: '-0.3125px',
                            lineHeight: '24px',
                          }}
                        >
                          Password
                        </span>
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '16px',
                            fontWeight: 400,
                            color: '#71717a',
                            letterSpacing: '-0.1504px',
                            lineHeight: '20px',
                          }}
                        >
                          {formatPasswordSecuritySubtitle(
                            hasPasswordInDb,
                            securitySettings.passwordLastChanged,
                            profile?.createdAt,
                          )}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={openPasswordChangeModal}
                      className="w-full h-[52px] flex items-center justify-center rounded-[10px] transition-colors hover:bg-[#2a2a2e]"
                      style={{
                        backgroundColor: '#242426',
                        color: '#FFF',
                        border: 'none',
                        cursor: 'pointer',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '16px',
                        fontWeight: 500,
                        letterSpacing: '-0.128px',
                        lineHeight: '24px',
                        boxSizing: 'border-box',
                      }}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно редактирования поля — только десктоп; на мобилке inline-редактирование */}
      {editingField && (
        <div
          className="fixed inset-0 z-[110] hidden md:flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(6px)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setEditingField(null)
              setEditingValue('')
            }
          }}
        >
          <div
            className="bg-[#151519] rounded-2xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 style={{ fontFamily: 'Inter, sans-serif', fontSize: '20px', fontWeight: 500, color: '#FFF', margin: 0 }}>
                {editingField === 'name' ? 'Edit name' : editingField === 'username' ? 'Edit username' : 'Edit email'}
              </h3>
              <button
                onClick={() => {
                  setEditingField(null)
                  setEditingValue('')
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10"
                style={{ border: 'none', backgroundColor: 'transparent', cursor: 'pointer' }}
              >
                <X className="w-5 h-5" style={{ color: '#FFF' }} />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px', fontWeight: 500, color: '#71717a' }}>
                  {editingField === 'name' ? 'Full name' : editingField === 'username' ? 'Nickname' : 'Email'}
                </label>
                <input
                  type={editingField === 'email' ? 'email' : 'text'}
                  value={editingValue}
                  onChange={(e) => setEditingValue(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg"
                  style={{ backgroundColor: 'rgba(192, 192, 204, 0.16)', border: 'none', color: '#FFF', fontSize: '16px', outline: 'none' }}
                  autoFocus
                />
              </div>

              <div className="flex gap-3 justify-end mt-2">
                <button
                  onClick={() => {
                    setEditingField(null)
                    setEditingValue('')
                  }}
                  className="px-4 py-2.5 rounded-lg"
                  style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF', fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    setIsSavingField(true)
                    try {
                      const updateData: Record<string, string> = {}
                      if (editingField === 'name') updateData.name = editingValue
                      if (editingField === 'username') updateData.username = editingValue
                      if (editingField === 'email') updateData.email = editingValue

                      if (updateData.username) {
                        const usernameProfanity = getProfanityRejectionReason(
                          updateData.username,
                          'username',
                        )
                        if (usernameProfanity) {
                          alert(usernameProfanity)
                          return
                        }
                      }
                      if (updateData.name) {
                        const nameProfanity = getProfanityRejectionReason(updateData.name, 'name')
                        if (nameProfanity) {
                          alert(nameProfanity)
                          return
                        }
                      }

                      const response = await fetch('/api/profile', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updateData),
                      })

                      if (response.ok) {
                        const updatedProfile = await response.json()
                        setProfile(updatedProfile)
                        emitProfileUpdated({
                          name: updatedProfile.name,
                          username: updatedProfile.username,
                        })
                        if (editingField === 'name' && update) {
                          update({ ...session, user: { ...session?.user, name: editingValue } })
                        }
                        setEditingField(null)
                        setEditingValue('')
                      } else {
                        const error = await response.json()
                        alert(error.error || error.message || 'Error saving')
                      }
                    } catch (error) {
                      console.error('Error updating field:', error)
                      alert('An error occurred')
                    } finally {
                      setIsSavingField(false)
                    }
                  }}
                  disabled={isSavingField || !editingValue.trim()}
                  className="px-4 py-2.5 rounded-lg"
                  style={{ background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)', color: '#FFF', fontSize: '14px', fontWeight: 500, border: 'none', cursor: 'pointer', opacity: (isSavingField || !editingValue.trim()) ? 0.5 : 1 }}
                >
                  {isSavingField ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Модалка установки/смены пароля — только десктоп; на мобилке inline-редактирование on the card */}
      {isPasswordModalOpen && (
        <div
          className="fixed inset-0 z-[110] hidden md:flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(6px)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closePasswordChangeModal()
            }
          }}
        >
          <div
            className="flex flex-col"
            style={{
              backgroundColor: '#151519',
              borderRadius: '12px',
              width: '400px',
              maxWidth: '95vw',
              padding: '24px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 style={{ fontFamily: 'Inter, sans-serif', fontSize: '18px', fontWeight: 600, color: '#FFF' }}>
                {passwordChangeStep === 'email-code'
                  ? 'Code from email'
                  : 'Edit password'}
              </h3>
              <button
                type="button"
                onClick={closePasswordChangeModal}
                className="w-8 h-8 flex items-center justify-center rounded-full transition-colors hover:bg-white/10"
                style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
              >
                <X className="w-4 h-4" style={{ color: '#FFF' }} />
              </button>
            </div>

            {passwordChangeStep === 'email-code' ? (
              <div className="flex flex-col gap-4">
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px', color: '#a1a1aa', lineHeight: '1.5', margin: 0 }}>
                  We sent a code to {profile?.email}. Enter it to set a new password.
                </p>
                <div className="profile-input-shell">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={passwordEmailCode}
                    onChange={(e) => {
                      setPasswordEmailCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      setPasswordError('')
                    }}
                    placeholder="000000"
                    autoFocus
                    className="profile-input-shell__input w-full px-4 py-3 text-center text-xl font-mono"
                    style={{ color: '#FFF', letterSpacing: '0.3em' }}
                  />
                </div>
                {passwordError && (
                  <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', color: '#ef4444', margin: 0 }}>
                    {passwordError}
                  </p>
                )}
                <div className="flex gap-3 mt-2">
                  <button
                    type="button"
                    onClick={closePasswordChangeModal}
                    className="flex-1 px-4 py-3 rounded-lg"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.06)',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (passwordEmailCode.length !== 6) {
                        setPasswordError('Enter 6-digit code')
                        return
                      }
                      setPasswordError('')
                      setPasswordChangeStep('new-password')
                    }}
                    disabled={passwordEmailCode.length !== 6}
                    className="flex-1 px-4 py-3 rounded-lg"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      border: 'none',
                      cursor: 'pointer',
                      opacity: passwordEmailCode.length !== 6 ? 0.5 : 1,
                    }}
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {passwordChangeStep === 'credentials' && (
                  <div className="flex flex-col gap-2">
                    <label style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px', fontWeight: 500, color: '#a1a1aa' }}>
                      Current password
                    </label>
                    <div className="profile-input-shell relative">
                      <input
                        type={showOldPassword ? 'text' : 'password'}
                        value={passwordForm.currentPassword}
                        onChange={(e) => {
                          setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                          setPasswordError('')
                        }}
                        placeholder="Enter current password"
                        autoComplete="current-password"
                        className="profile-input-shell__input w-full px-4 py-3 pr-12"
                        style={{ color: '#FFF', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowOldPassword((v) => !v)}
                        aria-label={showOldPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-white/70 transition-colors hover:bg-white/5 hover:text-white"
                      >
                        {showOldPassword ? (
                          <EyeOff className="size-5" strokeWidth={1.75} />
                        ) : (
                          <Eye className="size-5" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <label style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px', fontWeight: 500, color: '#a1a1aa' }}>
                    New password
                  </label>
                  <div className="profile-input-shell relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={(e) => {
                        setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                        setPasswordError('')
                      }}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      className="profile-input-shell__input w-full px-4 py-3 pr-12"
                      style={{ color: '#FFF', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((v) => !v)}
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-white/70 transition-colors hover:bg-white/5 hover:text-white"
                    >
                      {showNewPassword ? (
                        <EyeOff className="size-5" strokeWidth={1.75} />
                      ) : (
                        <Eye className="size-5" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px', fontWeight: 500, color: '#a1a1aa' }}>
                    Confirm password
                  </label>
                  <div className="profile-input-shell relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => {
                        setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                        setPasswordError('')
                      }}
                      placeholder="Repeat new password"
                      autoComplete="new-password"
                      className="profile-input-shell__input w-full px-4 py-3 pr-12"
                      style={{ color: '#FFF', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-white/70 transition-colors hover:bg-white/5 hover:text-white"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-5" strokeWidth={1.75} />
                      ) : (
                        <Eye className="size-5" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                </div>

                {passwordError && (
                  <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', color: '#ef4444', margin: 0 }}>
                    {passwordError}
                  </p>
                )}

                <div className="flex gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (passwordChangeStep === 'new-password') {
                        setPasswordChangeStep('email-code')
                        setPasswordError('')
                        return
                      }
                      closePasswordChangeModal()
                    }}
                    className="flex-1 px-4 py-3 rounded-lg"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.06)',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {passwordChangeStep === 'new-password' ? 'Back' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={submitPasswordChange}
                    disabled={
                      isSavingPassword
                      || !passwordForm.newPassword
                      || !passwordForm.confirmPassword
                      || (passwordChangeStep === 'credentials' && !passwordForm.currentPassword)
                    }
                    className="flex-1 px-4 py-3 rounded-lg"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      border: 'none',
                      cursor: 'pointer',
                      opacity:
                        isSavingPassword
                        || !passwordForm.newPassword
                        || !passwordForm.confirmPassword
                        || (passwordChangeStep === 'credentials' && !passwordForm.currentPassword)
                          ? 0.5
                          : 1,
                    }}
                  >
                    {isSavingPassword ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      </div>
    </div>
  )
}
