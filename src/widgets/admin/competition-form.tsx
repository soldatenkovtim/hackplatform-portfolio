'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Input } from '@/shared/ui'
import {
  Competition,
  CompetitionStatus,
  CompetitionTheme,
  CompetitionLevel,
  CompetitionCategory,
  CompetitionScoringMode,
  CompetitionType,
  CompetitionRuleSection,
  CompetitionRegistrationCriterion,
  CompetitionRatingCriterion,
} from '@/entities/competition/types'
import { CompetitionRulesEditor } from '@/widgets/admin/competition-rules-editor'
import { RegistrationCriteriaEditor } from '@/widgets/admin/registration-criteria-editor'
import { RatingCriteriaEditor } from '@/widgets/admin/rating-criteria-editor'
import {
  DEFAULT_RATING_CRITERIA,
  sanitizeRatingCriteria,
  validateRatingCriteria,
} from '@/entities/competition/lib/rating-criteria'
import {
  toDatetimeLocalInput,
  toStorageDateTime,
} from '@/entities/competition/lib/competition-dates'
import {
  getCompetitionPath,
  normalizeCompetitionSlug,
} from '@/entities/competition/lib/competition-slug'
import {
  findCurrentFeatured,
  findCurrentHomepage,
} from '@/shared/lib/competition-placements'
import { Save, Eye, ChevronDown, Search, RotateCcw, UserX, ChevronRight, RefreshCw } from 'lucide-react'
import type { CompetitionImageAdjustments } from '@/entities/competition/lib/competition-image-adjustments'
import { CompetitionPlatformImagesSection } from '@/widgets/admin/competition-platform-images-section'
import type { CompetitionImageSlot } from '@/entities/competition/lib/competition-image-specs'
import {
  buildCompetitionPlacementsPreviewUrl,
  buildCompetitionPreviewUrl,
  generatePreviewToken,
} from '@/shared/lib/competition-preview'
import { adminCanPublishCompetition } from '@/shared/lib/competition-design-workflow'
import { formatShortDescriptionForTwoLines } from '@/entities/competition/lib/short-description'

const GRADIENT_BTN = { background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)', color: '#FFF' }
const DARK_CARD = { backgroundColor: 'rgba(255, 255, 255, 0.03)', borderLeft: '4px solid rgba(168, 85, 247, 0.5)', borderRadius: '12px', padding: '24px' }
const DARK_SECONDARY = { backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF', border: '1px solid rgba(255, 255, 255, 0.2)' }

function FormCard({ children, className = '', dark }: { children: React.ReactNode; className?: string; dark?: boolean }) {
  return dark ? (
    <div className={`p-6 rounded-xl border-l-4 ${className}`} style={DARK_CARD as React.CSSProperties}>
      {children}
    </div>
  ) : (
    <div className={`bg-white rounded-xl p-6 shadow-soft ${className}`}>{children}</div>
  )
}

export type CompetitionFormVariant = 'full' | 'content-only' | 'designer'

interface CompetitionFormProps {
  competition?: Competition
  onSuccess?: () => void
  variant?: 'default' | 'dark'
  /** bug-bounty — API и сессия корневой админки багбаунти */
  apiMode?: 'platform' | 'bug-bounty'
  /** designer — только макеты (панель дизайнера) */
  formVariant?: CompetitionFormVariant
  /** Обновление превью «как на сайте» при изменении кадров */
  onDesignerLiveChange?: (competition: Competition) => void
  onDesignerCropSlotFocus?: (slot: import('@/entities/competition/lib/competition-image-specs').CompetitionImageSlot) => void
  onDesignerPreviewSaved?: (competition: Competition) => void
}

export function CompetitionForm({
  competition,
  onSuccess,
  variant = 'default',
  apiMode = 'platform',
  formVariant = 'full',
  onDesignerLiveChange,
  onDesignerCropSlotFocus,
  onDesignerPreviewSaved,
}: CompetitionFormProps) {
  const router = useRouter()
  const isDark = variant === 'dark'
  const isDesignerForm = formVariant === 'designer'
  const hideImages = formVariant === 'content-only' || isDesignerForm
  const titleClass = isDark ? 'text-xl font-semibold mb-4' : 'text-xl font-semibold mb-4 text-gray-900'
  const titleStyle = isDark ? { color: '#FFF' as const } : undefined
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Форма
  const [title, setTitle] = useState(competition?.title || '')
  const [leaderboardBadgeLabel, setLeaderboardBadgeLabel] = useState(
    competition?.leaderboardBadgeLabel || '',
  )
  const [shortDescription, setShortDescription] = useState(competition?.shortDescription || '')
  const [description, setDescription] = useState(competition?.description || '')
  const [status] = useState<CompetitionStatus>(
    competition?.status === 'preview' ? 'upcoming' : competition?.status || 'upcoming',
  )
  const [theme] = useState<CompetitionTheme>(competition?.theme || 'ML')
  const [level] = useState<CompetitionLevel>(competition?.level || 'intermediate')
  const defaultStart = toDatetimeLocalInput(
    competition?.startDate || new Date().toISOString().split('T')[0],
  )
  const defaultEnd = toDatetimeLocalInput(
    competition?.endDate ||
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  )
  const [startAt, setStartAt] = useState(defaultStart)
  const [endAt, setEndAt] = useState(defaultEnd)
  const [organizer, setOrganizer] = useState(competition?.organizer || '')
  const [prize, setPrize] = useState(competition?.prize || '')
  const [prizeEquivalent, setPrizeEquivalent] = useState(competition?.prizeEquivalent || '')
  const [telegramLink, setTelegramLink] = useState(competition?.telegramLink || '')
  const [isFeatured, setIsFeatured] = useState(competition?.category === 'featured')
  const [showOnHomepage, setShowOnHomepage] = useState(Boolean(competition?.showOnHomepage))
  const [slug, setSlug] = useState(competition?.slug ?? '')
  const [slugError, setSlugError] = useState('')
  const [slugChecking, setSlugChecking] = useState(false)
  const [category] = useState<CompetitionCategory>(
    competition?.category && competition.category !== 'featured'
      ? competition.category
      : 'product',
  )
  const [datasetUrl] = useState(competition?.datasetUrl || '')
  const [selectedDatasetId] = useState<string>(competition?.datasetId || '')
  const [competitionTags] = useState<string[]>(competition?.tags || [])
  const [rulesSections, setRulesSections] = useState<CompetitionRuleSection[]>(
    competition?.rulesSections?.length
      ? competition.rulesSections
      : competition?.rules?.trim()
        ? [{ title: 'Правила competitions', body: competition.rules }]
        : [],
  )
  const [competitionType, setCompetitionType] = useState<CompetitionType>(
    competition?.competitionType || 'algo',
  )
  const [credentialsExpanded, setCredentialsExpanded] = useState(
    Boolean(competition?.competitionType),
  )
  const [credentialActionUrl, setCredentialActionUrl] = useState(
    competition?.credentialActionUrl || '',
  )
  const [scoringMode] = useState<CompetitionScoringMode>(
    'profit_loss',
  )

  const [credentialStats, setCredentialStats] = useState<{
    total: number; assigned: number; available: number; pending: number
  } | null>(null)
  const [credentialInput, setCredentialInput] = useState('')
  const [credentialUploading, setCredentialUploading] = useState(false)
  const [credentialError, setCredentialError] = useState('')
  const [credentialSuccess, setCredentialSuccess] = useState('')

  type CredentialRecord = {
    id: string
    competitionId: string
    apiKey: string | null
    login: string | null
    password: string | null
    assignedTo: string | null
    assignedAt: string | null
    createdAt: string
  }
  const [credentialsList, setCredentialsList] = useState<CredentialRecord[]>([])
  const [credentialsListOpen, setCredentialsListOpen] = useState(false)
  const [credentialSearch, setCredentialSearch] = useState('')
  const [credentialActionLoading, setCredentialActionLoading] = useState<string | null>(null)
  const [reassignTarget, setReassignTarget] = useState<{ credentialId: string; currentEmail: string | null } | null>(null)
  const [reassignEmail, setReassignEmail] = useState('')
  const [credentialActionError, setCredentialActionError] = useState('')

  const credUrl = useCallback((compId: string) =>
    apiMode === 'bug-bounty'
      ? `/api/bug-bounty/admin/competitions/${compId}/credentials`
      : `/api/admin/competitions/${compId}/credentials`
  , [apiMode])

  const credFetchOpts = useCallback(() =>
    apiMode === 'bug-bounty' ? { credentials: 'include' as const } : {}
  , [apiMode])

  const loadCredentialStats = useCallback(async (compId: string) => {
    try {
      const res = await fetch(credUrl(compId), credFetchOpts())
      if (res.ok) {
        const data = await res.json()
        setCredentialStats(data.stats)
        setCredentialsList(data.credentials ?? [])
        if (data.stats.total > 0) setCredentialsExpanded(true)
      }
    } catch (err) {
      console.error('Failed to load credential stats:', err)
    }
  }, [credUrl, credFetchOpts])

  useEffect(() => {
    if (competition?.id) {
      void loadCredentialStats(competition.id)
    }
  }, [competition?.id, loadCredentialStats])

  const safeFetchJson = async (res: Response) => {
    const text = await res.text()
    if (!text) throw new Error(`Server returned an empty response (${res.status})`)
    try {
      return JSON.parse(text)
    } catch {
      throw new Error(`Server error (${res.status}): ${text.slice(0, 200)}`)
    }
  }

  const handleUploadCredentials = async () => {
    if (!credentialInput.trim() || !localCompetitionId) return
    setCredentialUploading(true)
    setCredentialError('')
    setCredentialSuccess('')
    try {
      const savedCompetitionType =
        allCompetitions.find((c) => c.id === localCompetitionId)?.competitionType ??
        competition?.competitionType

      if (savedCompetitionType && savedCompetitionType !== competitionType) {
        throw new Error(
          `Сначала сохраните competition с типом «${competitionType === 'algo' ? 'Алго' : 'Ручное'}», затем добавьте ${
            competitionType === 'algo' ? 'API ключи' : 'демо-аккаунты'
          }. Now в данных сохранён тип «${savedCompetitionType === 'algo' ? 'Алго' : 'Ручное'}».`,
        )
      }

      const lines = credentialInput.trim().split('\n').filter(Boolean)
      const creds = lines.map((line) => {
        const parts = line.split(/[,;\t]/).map((s) => s.trim())
        if (competitionType === 'trading') {
          return { login: parts[0] || '', password: parts[1] || '' }
        }
        return { apiKey: parts[0] || '' }
      })
      const res = await fetch(credUrl(localCompetitionId), {
        ...credFetchOpts(),
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credentials: creds }),
      })
      const data = await safeFetchJson(res)
      if (!res.ok) throw new Error(data.error || 'Loading error')
      setCredentialStats(data.stats)
      setCredentialInput('')
      setCredentialSuccess(
        `Добавлено: ${data.added}.` +
        (data.distributed > 0 ? ` Распределено ожидающим: ${data.distributed}.` : ''),
      )
      void loadCredentialStats(localCompetitionId)
    } catch (err) {
      setCredentialError(err instanceof Error ? err.message : 'Loading error')
    } finally {
      setCredentialUploading(false)
    }
  }

  const [registrationCriteria, setRegistrationCriteria] = useState<
    CompetitionRegistrationCriterion[]
  >(competition?.registrationCriteria ?? [])
  const [isRegistrationCriteriaOpen, setIsRegistrationCriteriaOpen] = useState(false)
  const [ratingCriteria, setRatingCriteria] = useState<CompetitionRatingCriterion[]>(
    competition?.ratingCriteria?.length
      ? competition.ratingCriteria
      : DEFAULT_RATING_CRITERIA,
  )
  const [heroMobileImageUrl, setHeroMobileImageUrl] = useState(
    competition?.heroMobileImageUrl || competition?.imageUrl || '',
  )
  const [heroDesktopImageUrl, setHeroDesktopImageUrl] = useState(
    competition?.heroDesktopImageUrl || competition?.imageUrl || '',
  )
  const [featuredCardImageUrl, setFeaturedCardImageUrl] = useState(
    competition?.featuredCardImageUrl || '',
  )
  const [homepageMobileImageUrl, setHomepageMobileImageUrl] = useState(
    competition?.homepageMobileImageUrl || '',
  )
  const [homepageDesktopImageUrl, setHomepageDesktopImageUrl] = useState(
    competition?.homepageDesktopImageUrl || '',
  )
  const [profileMobileImageUrl, setProfileMobileImageUrl] = useState(
    competition?.profileMobileImageUrl || '',
  )
  const [profileDesktopImageUrl, setProfileDesktopImageUrl] = useState(
    competition?.profileDesktopImageUrl || '',
  )
  const [iconUrl, setIconUrl] = useState(competition?.iconUrl || '')
  const [imageAdjustments, setImageAdjustments] = useState<CompetitionImageAdjustments>(
    competition?.imageAdjustments ?? {},
  )
  const [imageUploading, setImageUploading] = useState(false)
  const [previewToken, setPreviewToken] = useState(competition?.previewToken ?? '')
  const [savedAsPreview, setSavedAsPreview] = useState(competition?.status === 'preview')
  const [localCompetitionId, setLocalCompetitionId] = useState(competition?.id)
  const isPreviewMode = savedAsPreview || competition?.status === 'preview'
  const isDesignerHandoffReady = competition?.designWorkflow === 'designer_done'
  const showPublishAction = adminCanPublishCompetition(competition, savedAsPreview)
  const isPublishedEdit = Boolean(
    competition &&
      ['open', 'upcoming', 'reviewing'].includes(competition.status) &&
      !showPublishAction,
  )

  useEffect(() => {
    setLocalCompetitionId(competition?.id)
    setPreviewToken(competition?.previewToken ?? '')
    setSavedAsPreview(competition?.status === 'preview')
  }, [competition?.id, competition?.previewToken, competition?.status])
  const [isHiring] = useState(competition?.isHiring || false)
  const [vacancies] = useState(competition?.vacancies || [])
  const [allCompetitions, setAllCompetitions] = useState<Competition[]>([])
  const shortDescriptionPreview = formatShortDescriptionForTwoLines(shortDescription)
  const shortDescriptionPreviewLines = shortDescriptionPreview.split('\n')
  const shortDescriptionFirstLineLength = shortDescriptionPreviewLines[0]?.length ?? 0

  const currentFeaturedOther = findCurrentFeatured(allCompetitions, localCompetitionId)
  const currentHomepageOther = findCurrentHomepage(allCompetitions, localCompetitionId)

  const handleCredentialAction = useCallback(async (
    credId: string,
    act: 'revoke' | 'reassign' | 'replace',
    email?: string,
  ) => {
    if (!localCompetitionId) return
    setCredentialActionLoading(credId)
    setCredentialActionError('')
    try {
      const res = await fetch(credUrl(localCompetitionId), {
        ...credFetchOpts(),
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credentialId: credId, action: act, newEmail: email }),
      })
      const text = await res.text()
      if (!text) throw new Error(`Server returned an empty response (${res.status})`)
      let data: Record<string, unknown>
      try { data = JSON.parse(text) } catch { throw new Error(`Server error (${res.status})`) }
      if (!res.ok) throw new Error((data.error as string) || 'Error')
      setCredentialStats(data.stats as typeof credentialStats)
      setCredentialsList((data.credentials ?? []) as CredentialRecord[])
      setReassignTarget(null)
      setReassignEmail('')
    } catch (err) {
      setCredentialActionError(err instanceof Error ? err.message : 'Error')
    } finally {
      setCredentialActionLoading(null)
    }
  }, [localCompetitionId, credUrl, credFetchOpts])

  const buildLivePreviewCompetition = useCallback((): Competition => {
    const base = competition ?? ({} as Competition)
    return {
      ...base,
      id: localCompetitionId ?? base.id ?? '',
      title: title || base.title || '',
      shortDescription: shortDescription || base.shortDescription || '',
      description: description || base.description || '',
      status: base.status ?? 'draft',
      theme: theme ?? base.theme ?? 'ML',
      level: level ?? base.level ?? 'intermediate',
      startDate: base.startDate ?? '',
      endDate: endAt ? toStorageDateTime(endAt, true) : base.endDate ?? '',
      organizer: organizer || base.organizer || '',
      prize: prize || base.prize,
      prizeEquivalent: prizeEquivalent || base.prizeEquivalent,
      participantsCount: base.participantsCount ?? 0,
      category: isFeatured ? 'featured' : category,
      showOnHomepage,
      heroMobileImageUrl,
      heroDesktopImageUrl,
      imageUrl: heroMobileImageUrl || base.imageUrl,
      featuredCardImageUrl,
      homepageMobileImageUrl,
      homepageDesktopImageUrl,
      profileMobileImageUrl,
      profileDesktopImageUrl,
      iconUrl,
      imageAdjustments,
      previewToken,
      slug: slug || base.slug,
      telegramLink: telegramLink || undefined,
    }
  }, [
    competition,
    localCompetitionId,
    title,
    shortDescription,
    description,
    theme,
    level,
    endAt,
    organizer,
    prize,
    prizeEquivalent,
    telegramLink,
    isFeatured,
    category,
    showOnHomepage,
    heroMobileImageUrl,
    heroDesktopImageUrl,
    featuredCardImageUrl,
    homepageMobileImageUrl,
    homepageDesktopImageUrl,
    profileMobileImageUrl,
    profileDesktopImageUrl,
    iconUrl,
    imageAdjustments,
    previewToken,
    slug,
  ])
  const livePreviewCompetition = isDesignerForm ? buildLivePreviewCompetition() : undefined

  useEffect(() => {
    if (!isDesignerForm || !onDesignerLiveChange) return
    onDesignerLiveChange(buildLivePreviewCompetition())
  }, [isDesignerForm, onDesignerLiveChange, buildLivePreviewCompetition])

  const handleFeaturedToggle = (checked: boolean) => {
    if (!checked) {
      setIsFeatured(false)
      return
    }
    if (
      currentFeaturedOther &&
      !window.confirm(
        `Now в «Избранных competitions»: «${currentFeaturedOther.title}».\n\nЗаменить? Прежнее competition будет откреплено.`,
      )
    ) {
      return
    }
    setIsFeatured(true)
  }

  const handleHomepageToggle = (checked: boolean) => {
    if (!checked) {
      setShowOnHomepage(false)
      return
    }
    if (
      currentHomepageOther &&
      !window.confirm(
        `Now на главной странице: «${currentHomepageOther.title}».\n\nЗаменить? Другое competition будет снято с главной.`,
      )
    ) {
      return
    }
    setShowOnHomepage(true)
  }

  useEffect(() => {
    if (apiMode !== 'bug-bounty') return
    void fetch('/api/bug-bounty/admin/competitions', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setAllCompetitions(Array.isArray(data) ? data : []))
      .catch(() => setAllCompetitions([]))
  }, [apiMode])

  const apiBase =
    apiMode === 'bug-bounty' ? '/api/bug-bounty/admin/competitions' : '/api/admin/competitions'
  const fetchInit: RequestInit =
    apiMode === 'bug-bounty' ? { credentials: 'include' } : {}

  useEffect(() => {
    if (apiMode !== 'bug-bounty' || isDesignerForm) {
      setSlugChecking(false)
      setSlugError('')
      return
    }
    const normalized = normalizeCompetitionSlug(slug)
    if (!normalized) {
      setSlugError('')
      return
    }

    const timer = setTimeout(async () => {
      setSlugChecking(true)
      try {
        const params = new URLSearchParams({ slug: normalized })
        if (localCompetitionId) params.set('excludeId', localCompetitionId)
        const res = await fetch(
          `/api/bug-bounty/admin/competitions/check-slug?${params}`,
          fetchInit,
        )
        const data = (await res.json()) as { available?: boolean; error?: string }
        setSlugError(data.available ? '' : (data.error ?? 'URL is taken'))
      } catch {
        setSlugError('')
      } finally {
        setSlugChecking(false)
      }
    }, 400)

    return () => clearTimeout(timer)
  }, [slug, localCompetitionId, apiMode, isDesignerForm])

  const getSlotImageUrl = (slot: CompetitionImageSlot): string => {
    switch (slot) {
      case 'heroMobile':
        return heroMobileImageUrl
      case 'heroDesktop':
        return heroDesktopImageUrl
      case 'carouselMobile':
        return iconUrl
      case 'homepageMobile':
        return homepageMobileImageUrl
      case 'homepageDesktop':
        return homepageDesktopImageUrl
      case 'featuredDesktop':
        return featuredCardImageUrl
      case 'profileMobile':
        return profileMobileImageUrl
      case 'profileDesktop':
        return profileDesktopImageUrl
      default:
        return ''
    }
  }

  const setImageUrlForSlot = (slot: CompetitionImageSlot, url: string) => {
    switch (slot) {
      case 'heroMobile':
        setHeroMobileImageUrl(url)
        break
      case 'heroDesktop':
        setHeroDesktopImageUrl(url)
        break
      case 'carouselMobile':
        setIconUrl(url)
        break
      case 'homepageMobile':
        setHomepageMobileImageUrl(url)
        break
      case 'homepageDesktop':
        setHomepageDesktopImageUrl(url)
        break
      case 'featuredDesktop':
        setFeaturedCardImageUrl(url)
        break
      case 'profileMobile':
        setProfileMobileImageUrl(url)
        break
      case 'profileDesktop':
        setProfileDesktopImageUrl(url)
        break
    }
  }

  const uploadCompetitionImage = async (file: File, slot: CompetitionImageSlot) => {
    setImageUploading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const uploadUrl =
        apiMode === 'bug-bounty'
          ? '/api/bug-bounty/admin/competitions/upload-image'
          : '/api/admin/competitions/upload-image'
      const response = await fetch(uploadUrl, {
        ...fetchInit,
        method: 'POST',
        body: formData,
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Image loading error')
      }
      setImageUrlForSlot(slot, data.url)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Image loading error')
    } finally {
      setImageUploading(false)
    }
  }

  const buildCompetitionPayload = (options?: {
    forceStatus?: CompetitionStatus
    keepPreviewToken?: boolean
    clearPreview?: boolean
  }) => {
    const nextStatus = options?.forceStatus ?? status
    const token =
      options?.clearPreview || nextStatus === 'open'
        ? undefined
        : options?.keepPreviewToken || nextStatus === 'preview'
          ? previewToken || generatePreviewToken()
          : undefined

    return {
      title,
      leaderboardBadgeLabel: leaderboardBadgeLabel.trim() || undefined,
      shortDescription,
      description,
      status: nextStatus,
      theme,
      level,
      startDate: toStorageDateTime(startAt, false),
      endDate: toStorageDateTime(endAt, true),
      organizer,
      prize: prize || undefined,
      prizeEquivalent: prizeEquivalent.trim() || undefined,
      telegramLink: telegramLink || undefined,
      datasetUrl: datasetUrl || undefined,
      datasetId: selectedDatasetId || undefined,
      tags: competitionTags.length > 0 ? competitionTags : undefined,
      rulesSections: rulesSections.length > 0 ? rulesSections : undefined,
      competitionType,
      credentialActionUrl: credentialActionUrl.trim() || undefined,
      scoringMode,
      registrationCriteria:
        scoringMode === 'profit_loss' && registrationCriteria.length > 0
          ? registrationCriteria.filter(
              (g) => g.label.trim() && g.options.some((o) => o.label.trim()),
            )
          : undefined,
      ratingCriteria: sanitizeRatingCriteria(ratingCriteria),
      heroMobileImageUrl: heroMobileImageUrl || undefined,
      heroDesktopImageUrl: heroDesktopImageUrl || undefined,
      imageUrl: heroMobileImageUrl || undefined,
      featuredCardImageUrl: featuredCardImageUrl || undefined,
      homepageMobileImageUrl: showOnHomepage ? homepageMobileImageUrl : '',
      homepageDesktopImageUrl: showOnHomepage ? homepageDesktopImageUrl || undefined : '',
      profileMobileImageUrl: profileMobileImageUrl || undefined,
      profileDesktopImageUrl: profileDesktopImageUrl || undefined,
      iconUrl: iconUrl || undefined,
      imageAdjustments:
        Object.keys(imageAdjustments).length > 0 ? imageAdjustments : undefined,
      previewToken: token,
      category: isFeatured ? 'featured' : category,
      slug: normalizeCompetitionSlug(slug) || undefined,
      showOnHomepage,
      isHiring,
      vacancies: vacancies.filter((v) => v.title && v.description),
    }
  }

  const buildDesignerImagePayload = (options?: {
    forceStatus?: CompetitionStatus
    keepPreviewToken?: boolean
    returnToAdmin?: boolean
  }) => {
    const nextStatus = options?.forceStatus ?? status
    const token =
      options?.keepPreviewToken || nextStatus === 'preview'
        ? previewToken || generatePreviewToken()
        : undefined

    const patch: Record<string, unknown> = {
      heroMobileImageUrl: heroMobileImageUrl || undefined,
      heroDesktopImageUrl: heroDesktopImageUrl || undefined,
      imageUrl: heroMobileImageUrl || undefined,
      featuredCardImageUrl: featuredCardImageUrl || undefined,
      homepageMobileImageUrl: showOnHomepage ? homepageMobileImageUrl : '',
      homepageDesktopImageUrl: showOnHomepage ? homepageDesktopImageUrl || undefined : '',
      profileMobileImageUrl: profileMobileImageUrl || undefined,
      profileDesktopImageUrl: profileDesktopImageUrl || undefined,
      iconUrl: iconUrl || undefined,
      imageAdjustments:
        Object.keys(imageAdjustments).length > 0 ? imageAdjustments : undefined,
    }

    if (options?.returnToAdmin) {
      return {
        ...patch,
        designWorkflow: 'designer_done' as const,
      }
    }

    return {
      ...patch,
      previewToken: token,
      status: nextStatus,
    }
  }

  const persistCompetition = async (
    payload: ReturnType<typeof buildCompetitionPayload> | ReturnType<typeof buildDesignerImagePayload>,
  ) => {
    const url = localCompetitionId ? `${apiBase}/${localCompetitionId}` : apiBase
    const method = localCompetitionId ? 'PUT' : 'POST'
    const response = await fetch(url, {
      ...fetchInit,
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Save error competitions')
    }
    const saved = (await response.json()) as Competition
    if (saved.id) setLocalCompetitionId(saved.id)
    if (saved.previewToken) setPreviewToken(saved.previewToken)
    return saved
  }

  const handleReturnToAdmin = async () => {
    if (!localCompetitionId) {
      setError('Сначала сохраните макеты')
      return
    }
    setLoading(true)
    setError('')
    try {
      await persistCompetition(
        buildDesignerImagePayload({ returnToAdmin: true, keepPreviewToken: true }),
      )
      onSuccess?.()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Handoff to admin error')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isDesignerForm) {
      await handleReturnToAdmin()
      return
    }
    setLoading(true)
    setError('')

    if (slugError) {
      setError(slugError)
      setLoading(false)
      return
    }

    const ratingCriteriaError = validateRatingCriteria(ratingCriteria)
    if (ratingCriteriaError) {
      setError(ratingCriteriaError)
      setLoading(false)
      return
    }

    try {
      const publishNow = showPublishAction
      const competitionData = {
        ...buildCompetitionPayload({
          clearPreview: publishNow,
          forceStatus: publishNow ? 'open' : undefined,
        }),
        ...(publishNow && isDesignerHandoffReady ? { designWorkflow: 'none' as const } : {}),
      }

      await persistCompetition(competitionData)
      if (publishNow) {
        setSavedAsPreview(false)
        setPreviewToken('')
      }

      if (onSuccess) {
        onSuccess()
      } else if (apiMode !== 'bug-bounty') {
        router.push('/admin/competitions')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save error competitions')
    } finally {
      setLoading(false)
    }
  }

  const handlePreview = async () => {
    setLoading(true)
    setError('')

    if (isDesignerForm && !localCompetitionId) {
      setError('Сначала сохраните макеты')
      setLoading(false)
      return
    }

    if (slugError) {
      setError(slugError)
      setLoading(false)
      return
    }

    if (!title.trim()) {
      setError('Укажите название competitions для предпросмотра')
      setLoading(false)
      return
    }

    try {
      const token = previewToken || generatePreviewToken()
      setPreviewToken(token)
      const saved = await persistCompetition(
        isDesignerForm
          ? buildDesignerImagePayload({ forceStatus: 'preview', keepPreviewToken: true })
          : buildCompetitionPayload({
              forceStatus: 'preview',
              keepPreviewToken: true,
            }),
      )
      setSavedAsPreview(true)
      const withToken = { ...saved, previewToken: saved.previewToken ?? token, status: 'preview' as const }
      if (isDesignerForm) onDesignerPreviewSaved?.(withToken)
      window.open(buildCompetitionPlacementsPreviewUrl(withToken), '_blank', 'noopener,noreferrer')
      window.open(buildCompetitionPreviewUrl(withToken), '_blank', 'noopener,noreferrer')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Preview error')
    } finally {
      setLoading(false)
    }
  }

  if (isDesignerForm) {
    return (
      <form onSubmit={handleSubmit} className={`space-y-6 ${isDark ? 'admin-competition-form' : ''}`}>
        {error && (
          <div
            className="px-5 py-4 rounded-lg"
            style={
              isDark
                ? {
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: '#FCA5A5',
                  }
                : { backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c' }
            }
          >
            {error}
          </div>
        )}

        <FormCard dark={isDark}>
          <h2 className={titleClass} style={titleStyle}>
            {title || 'Соревнование'}
          </h2>
          <p className="text-sm mb-6" style={isDark ? { color: 'rgba(255,255,255,0.55)' } : { color: '#6b7280' }}>
            Настройте изображения и кадры. Когда готово — «Предпросмотр» or «Передать админу».
          </p>

          <CompetitionPlatformImagesSection
            platform="desktop"
            getImageUrl={getSlotImageUrl}
            onImageUrlChange={setImageUrlForSlot}
            adjustments={imageAdjustments}
            onAdjustmentsChange={setImageAdjustments}
            onUpload={(slot, file) => void uploadCompetitionImage(file, slot)}
            imageUploading={imageUploading}
            showOnHomepage={showOnHomepage}
            onCropSlotFocus={onDesignerCropSlotFocus}
            previewCompetition={livePreviewCompetition}
            dark={isDark}
          />

          <div className="border-t border-white/10 pt-8 mt-8">
            <CompetitionPlatformImagesSection
              platform="mobile"
              getImageUrl={getSlotImageUrl}
              onImageUrlChange={setImageUrlForSlot}
              adjustments={imageAdjustments}
              onAdjustmentsChange={setImageAdjustments}
              onUpload={(slot, file) => void uploadCompetitionImage(file, slot)}
              imageUploading={imageUploading}
              showOnHomepage={showOnHomepage}
              onCropSlotFocus={onDesignerCropSlotFocus}
              previewCompetition={livePreviewCompetition}
              dark={isDark}
            />
          </div>
        </FormCard>

        <p className="text-xs text-zinc-500">
          Прокрутите вниз после сохранения — or нажмите «Предпросмотр» для полной страницы в новой
          вкладке. Под каждым пунктом есть превью «как на сайте».
        </p>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            style={isDark ? DARK_SECONDARY : undefined}
            onClick={() => void handlePreview()}
            className="flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Предпросмотр на сайте
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            style={isDark ? DARK_SECONDARY : undefined}
            onClick={async () => {
              setLoading(true)
              setError('')
              try {
                await persistCompetition(buildDesignerImagePayload({ forceStatus: 'draft' }))
                onSuccess?.()
              } catch (err: unknown) {
                setError(err instanceof Error ? err.message : 'Save error')
              } finally {
                setLoading(false)
              }
            }}
            className="flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save черновик
          </Button>
          {isDark ? (
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all disabled:opacity-50"
              style={GRADIENT_BTN}
            >
              <Save className="w-4 h-4" />
              {loading ? 'Отправка…' : 'Передать админу'}
            </button>
          ) : (
            <Button type="submit" variant="primary" disabled={loading}>
              Передать админу
            </Button>
          )}
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-6 ${isDark ? 'admin-competition-form' : ''}`}>
      {showPublishAction && (
        <div
          className="px-5 py-4 rounded-lg text-sm"
          style={
            isDark
              ? {
                  backgroundColor: 'rgba(245, 158, 11, 0.12)',
                  border: '1px solid rgba(245, 158, 11, 0.35)',
                  color: '#fcd34d',
                }
              : { backgroundColor: '#fffbeb', border: '1px solid #fde68a', color: '#92400e' }
          }
        >
          {isDesignerHandoffReady && !isPreviewMode
            ? 'Дизайнер передал макеты. Проверьте карточки и нажмите «Опубликовать», чтобы открыть competition на сайте.'
            : competition?.status === 'draft'
              ? 'Соревнование сохранено как черновик. Нажмите «Опубликовать», чтобы открыть его на сайте.'
              : 'Соревнование в режиме предпросмотра на проде — его не видят в списках. Выберите статус и нажмите «Опубликовать», когда всё проверено. «Предпросмотр» обновит макеты и откроет их снова.'}
        </div>
      )}

      {isPublishedEdit && (
        <div
          className="px-5 py-4 rounded-lg text-sm"
          style={
            isDark
              ? {
                  backgroundColor: 'rgba(59, 130, 246, 0.12)',
                  border: '1px solid rgba(59, 130, 246, 0.35)',
                  color: '#93c5fd',
                }
              : { backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e40af' }
          }
        >
          Соревнование опубликовано и видно пользователям. Изменения сохранятся сразу — participants увидят обновлённую версию при следующей загрузке страницы.
          {competition?.updatedAt && (
            <span className="block mt-1 opacity-70">
              Последнее обновление: {new Date(competition.updatedAt).toLocaleString('ru-RU')}
            </span>
          )}
        </div>
      )}

      {error && (
        <div
          className="px-5 py-4 rounded-lg"
          style={isDark ? { backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#FCA5A5' } : { backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c' }}
        >
          {error}
        </div>
      )}

      {/* Основная информация */}
      <FormCard dark={isDark}>
        <h2 className={titleClass} style={titleStyle}>Основная информация</h2>
        <div className="space-y-4">
          <Input
            label="Название competitions *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Например: Предсказание цен на недвижимость"
          />

          <Input
            label="Название плашки в рейтинге"
            value={leaderboardBadgeLabel}
            onChange={(e) => setLeaderboardBadgeLabel(e.target.value)}
            placeholder="Например: Algo Trading Cup"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Short description *
            </label>
            <textarea
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              required
              rows={2}
              className="input w-full"
              placeholder="Short description для карточки competitions"
            />
            <p
              className="mt-2 text-xs leading-relaxed"
              style={isDark ? { color: 'rgba(255,255,255,0.55)' } : { color: '#6b7280' }}
            >
              В карточке показываются только 2 строки. Если хотите управлять переносом сами — поставьте
              Enter между строками. Если Enter не поставить, система автоматически перенесет текст после
              ~47 символов по словам (слово не разрывается).
            </p>
            <div
              className="mt-2 rounded-md px-3 py-2"
              style={
                isDark
                  ? {
                      backgroundColor: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }
                  : {
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                    }
              }
            >
              <p
                className="m-0 text-[11px] uppercase tracking-wide"
                style={isDark ? { color: 'rgba(255,255,255,0.45)' } : { color: '#64748b' }}
              >
                Превью переноса (как в карточке)
              </p>
              <p className="m-0 mt-1 text-sm whitespace-pre-line" style={isDark ? { color: '#E5E7EB' } : { color: '#334155' }}>
                {shortDescriptionPreview || 'Первая строка\nВторая строка'}
              </p>
              <p
                className="m-0 mt-1 text-[11px]"
                style={isDark ? { color: 'rgba(255,255,255,0.45)' } : { color: '#64748b' }}
              >
                Первая строка: {shortDescriptionFirstLineLength} / 47 символов
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full description *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={6}
              className="input w-full"
              placeholder="Подробное описание для блока «Description» на странице competitions: цель, формат participation, что важно participant."
            />
            <p
              className="mt-2 text-xs leading-relaxed"
              style={isDark ? { color: 'rgba(255,255,255,0.55)' } : { color: '#6b7280' }}
            >
              Этот текст отображается в блоке «Description» у competitions. Не дублируйте сюда настройки из
              других секций админки (приз, даты, правила, критерии оценки, теги и т.п.) — они задаются
              отдельно ниже.
            </p>
          </div>
        </div>
      </FormCard>

      {/* Тип competitions + учётные данные */}
      <FormCard dark={isDark}>
        <div className="flex items-center justify-between gap-4">
          <h2 className={titleClass} style={{ ...titleStyle, marginBottom: 0 }}>Тип competitions и учётные данные</h2>
          {!credentialsExpanded && (
            <span className="text-xs shrink-0" style={isDark ? { color: 'rgba(255,255,255,0.4)' } : { color: '#9ca3af' }}>
              Пропущено
            </span>
          )}
        </div>
        <p className="text-sm mt-2 mb-3" style={isDark ? { color: 'rgba(255,255,255,0.55)' } : { color: '#6b7280' }}>
          Если в соревновании не нужны API ключи or демо-аккаунты — нажмите «Пропустить».
        </p>
        {!credentialsExpanded ? (
          <button type="button" onClick={() => setCredentialsExpanded(true)}
            className="px-5 py-2 rounded-lg text-sm font-medium transition-all border"
            style={isDark
              ? { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)' }
              : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#475569' }}>
            Настроить учётные данные
          </button>
        ) : (
          <>
        <div className="flex items-center gap-3 mb-1">
          <button type="button" onClick={() => setCredentialsExpanded(false)}
            className="text-xs underline underline-offset-2 transition-colors"
            style={isDark ? { color: 'rgba(255,255,255,0.4)' } : { color: '#9ca3af' }}>
            Пропустить
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setCompetitionType('algo')}
            className="flex-1 rounded-lg px-4 py-3 text-sm font-medium transition-all border text-left"
            style={competitionType === 'algo'
              ? { backgroundColor: 'rgba(168,85,247,0.15)', borderColor: 'rgba(168,85,247,0.5)', color: '#c084fc' }
              : isDark ? { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)' }
                      : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#64748b' }}>
            Алго-competition
            <span className="block text-xs mt-1 opacity-70">Participants выдаются API ключи</span>
          </button>
          <button type="button" onClick={() => setCompetitionType('trading')}
            className="flex-1 rounded-lg px-4 py-3 text-sm font-medium transition-all border text-left"
            style={competitionType === 'trading'
              ? { backgroundColor: 'rgba(34,197,94,0.15)', borderColor: 'rgba(34,197,94,0.5)', color: '#4ade80' }
              : isDark ? { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)' }
                      : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#64748b' }}>
            Ручной трейдинг
            <span className="block text-xs mt-1 opacity-70">Participants выдаются логин + пароль</span>
          </button>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium mb-1" style={isDark ? { color: 'rgba(255,255,255,0.7)' } : { color: '#374151' }}>
            Ссылка для кнопки «{competitionType === 'algo' ? 'Ввести API токен' : 'Начать торговать'}»
          </label>
          <Input
            value={credentialActionUrl}
            onChange={(e) => setCredentialActionUrl(e.target.value)}
            placeholder="https://platform.example.com/trade"
            className="w-full"
          />
          <p className="mt-1 text-xs" style={isDark ? { color: 'rgba(255,255,255,0.45)' } : { color: '#6b7280' }}>
            Куда ведёт кнопка на вкладке API / Аккаунт. Оставьте пустым, чтобы скрыть кнопку.
          </p>
        </div>
        {competition?.id ? (
          <div className="mt-6 pt-6 border-t border-white/10">
            <h3 className="text-base font-medium mb-3" style={titleStyle}>
              {competitionType === 'algo' ? 'API ключи' : 'Демо-аккаунты'}
            </h3>
            {credentialStats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                {([
                  { label: 'Всего', value: credentialStats.total, color: isDark ? '#93c5fd' : '#2563eb' },
                  { label: 'Выдано', value: credentialStats.assigned, color: isDark ? '#86efac' : '#16a34a' },
                  { label: 'Свободно', value: credentialStats.available, color: isDark ? '#fde68a' : '#ca8a04' },
                  { label: 'Ожидают', value: credentialStats.pending, color: isDark ? '#fca5a5' : '#dc2626' },
                ] as const).map((s) => (
                  <div key={s.label} className="rounded-lg px-4 py-3 text-center"
                    style={isDark ? { backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }
                                  : { backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <p className="text-2xl font-bold m-0" style={{ color: s.color }}>{s.value}</p>
                    <p className="text-xs mt-1 m-0" style={isDark ? { color: 'rgba(255,255,255,0.55)' } : { color: '#6b7280' }}>{s.label}</p>
                  </div>
                ))}
              </div>
            )}
            {credentialStats && credentialStats.pending > 0 && (
              <div className="px-4 py-3 rounded-lg mb-4 text-sm"
                style={isDark ? { backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }
                              : { backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c' }}>
                {credentialStats.pending} пользовател{credentialStats.pending === 1 ? 'ь ожидает' : 'ей ожидают'} выдачи.
                Добавьте ещё {competitionType === 'algo' ? 'API ключей' : 'демо-аккаунтов'}!
              </div>
            )}
            <textarea value={credentialInput}
              onChange={(e) => { setCredentialInput(e.target.value); setCredentialError(''); setCredentialSuccess('') }}
              rows={6} className="input w-full font-mono text-sm"
              placeholder={competitionType === 'algo' ? 'sk-abc123\nsk-def456\nsk-ghi789' : 'user1@demo.com, password123\nuser2@demo.com, password456'} />
            <p className="mt-1 text-xs" style={isDark ? { color: 'rgba(255,255,255,0.45)' } : { color: '#6b7280' }}>
              {competitionType === 'algo' ? 'Каждая строка = один API ключ.' : 'Формат: логин, пароль через запятую / табуляцию.'}
            </p>
            {credentialError && (
              <div className="mt-2 px-4 py-3 rounded-lg text-sm"
                style={isDark ? { backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }
                              : { backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c' }}>{credentialError}</div>
            )}
            {credentialSuccess && (
              <div className="mt-2 px-4 py-3 rounded-lg text-sm"
                style={isDark ? { backgroundColor: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#86efac' }
                              : { backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534' }}>{credentialSuccess}</div>
            )}
            <button type="button" disabled={credentialUploading || !credentialInput.trim()}
              onClick={() => void handleUploadCredentials()}
              className="mt-3 flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-sm transition-all disabled:opacity-50"
              style={GRADIENT_BTN}>
              {credentialUploading ? 'Loading...' : `Add ${competitionType === 'algo' ? 'ключи' : 'аккаунты'}`}
            </button>

            {/* Assigned credentials list with revoke/reassign */}
            {credentialsList.length > 0 && (() => {
              const typedCreds = credentialsList.filter(c =>
                competitionType === 'trading' ? Boolean(c.login) : Boolean(c.apiKey),
              )
              const mismatchCount = credentialsList.length - typedCreds.length
              return (
              <div className="mt-6 pt-6 border-t border-white/10">
                {mismatchCount > 0 && (
                  <div className="px-4 py-2 rounded-lg mb-3 text-xs"
                    style={isDark ? { backgroundColor: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#fde68a' }
                                  : { backgroundColor: '#fffbeb', border: '1px solid #fde68a', color: '#92400e' }}>
                    {mismatchCount} {competitionType === 'trading' ? 'API ключ(ей)' : 'демо-аккаунт(ов)'} от другого типа competitions скрыт{mismatchCount === 1 ? '' : 'о'} из списка.
                  </div>
                )}
                {typedCreds.length > 0 && (
                <button type="button"
                  onClick={() => setCredentialsListOpen((v) => !v)}
                  className="w-full flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors hover:bg-white/5"
                  style={isDark ? { borderColor: 'rgba(255,255,255,0.1)' } : { borderColor: '#e2e8f0' }}>
                  <span className="text-sm font-medium" style={titleStyle}>
                    {competitionType === 'algo' ? 'Выданные ключи' : 'Выданные аккаунты'} ({typedCreds.filter(c => c.assignedTo).length} / {typedCreds.length})
                  </span>
                  <ChevronRight className={`h-4 w-4 transition-transform ${credentialsListOpen ? 'rotate-90' : ''}`} />
                </button>
                )}

                {credentialsListOpen && (
                  <div className="mt-3 space-y-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                      <input type="text" value={credentialSearch}
                        onChange={(e) => setCredentialSearch(e.target.value)}
                        placeholder="Search по email…"
                        className="w-full rounded-lg border pl-9 pr-4 py-2 text-sm"
                        style={isDark
                          ? { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }
                          : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#111' }} />
                    </div>

                    {credentialActionError && (
                      <div className="px-4 py-2 rounded-lg text-xs"
                        style={isDark ? { backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#FCA5A5' }
                                      : { backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c' }}>
                        {credentialActionError}
                      </div>
                    )}

                    {reassignTarget && (
                      <div className="px-4 py-3 rounded-lg space-y-2"
                        style={isDark ? { backgroundColor: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.3)' }
                                      : { backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe' }}>
                        <p className="text-xs" style={isDark ? { color: 'rgba(255,255,255,0.7)' } : { color: '#4b5563' }}>
                          Переназначить {competitionType === 'algo' ? 'ключ' : 'аккаунт'}
                          {reassignTarget.currentEmail && <> от <strong>{reassignTarget.currentEmail}</strong></>}
                        </p>
                        <div className="flex items-center gap-2">
                          <input type="email" value={reassignEmail}
                            onChange={(e) => setReassignEmail(e.target.value)}
                            placeholder="email нового пользователя"
                            className="flex-1 rounded-lg border px-3 py-1.5 text-sm"
                            style={isDark
                              ? { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.15)', color: '#fff' }
                              : { backgroundColor: '#fff', borderColor: '#e2e8f0', color: '#111' }} />
                          <button type="button"
                            disabled={!reassignEmail.trim() || credentialActionLoading === reassignTarget.credentialId}
                            onClick={() => void handleCredentialAction(reassignTarget.credentialId, 'reassign', reassignEmail)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
                            style={GRADIENT_BTN}>
                            {credentialActionLoading === reassignTarget.credentialId ? '…' : 'Назначить'}
                          </button>
                          <button type="button"
                            onClick={() => { setReassignTarget(null); setReassignEmail(''); setCredentialActionError('') }}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                            style={isDark ? { borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.6)' }
                                          : { borderColor: '#e2e8f0', color: '#6b7280' }}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="rounded-lg border overflow-hidden"
                      style={isDark ? { borderColor: 'rgba(255,255,255,0.08)' } : { borderColor: '#e2e8f0' }}>
                      <div className="max-h-[400px] overflow-y-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b" style={isDark ? { borderColor: 'rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.02)' }
                                                                    : { borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}>
                              <th className="px-3 py-2 text-left text-xs font-medium" style={isDark ? { color: 'rgba(255,255,255,0.5)' } : { color: '#6b7280' }}>#</th>
                              <th className="px-3 py-2 text-left text-xs font-medium" style={isDark ? { color: 'rgba(255,255,255,0.5)' } : { color: '#6b7280' }}>
                                {competitionType === 'algo' ? 'API ключ' : 'Логин / Пароль'}
                              </th>
                              <th className="px-3 py-2 text-left text-xs font-medium" style={isDark ? { color: 'rgba(255,255,255,0.5)' } : { color: '#6b7280' }}>User</th>
                              <th className="px-3 py-2 text-right text-xs font-medium" style={isDark ? { color: 'rgba(255,255,255,0.5)' } : { color: '#6b7280' }}>Действия</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(() => {
                              const searchLower = credentialSearch.trim().toLowerCase()
                              const base = typedCreds
                              const filtered = searchLower
                                ? base.filter(c =>
                                    c.assignedTo?.toLowerCase().includes(searchLower) ||
                                    c.apiKey?.toLowerCase().includes(searchLower) ||
                                    c.login?.toLowerCase().includes(searchLower))
                                : base
                              if (filtered.length === 0) {
                                return (
                                  <tr>
                                    <td colSpan={4} className="px-3 py-6 text-center text-xs"
                                      style={isDark ? { color: 'rgba(255,255,255,0.4)' } : { color: '#9ca3af' }}>
                                      {searchLower ? 'Ничего не найдено' : 'Нет ключей'}
                                    </td>
                                  </tr>
                                )
                              }
                              return filtered.map((cred, idx) => (
                                <tr key={cred.id}
                                  className="border-b last:border-0 transition-colors hover:bg-white/[0.02]"
                                  style={isDark ? { borderColor: 'rgba(255,255,255,0.05)' } : { borderColor: '#f1f5f9' }}>
                                  <td className="px-3 py-2 text-xs" style={isDark ? { color: 'rgba(255,255,255,0.35)' } : { color: '#9ca3af' }}>{idx + 1}</td>
                                  <td className="px-3 py-2 max-w-[200px]">
                                    <span className="font-mono text-xs break-all" style={isDark ? { color: 'rgba(255,255,255,0.7)' } : { color: '#374151' }}>
                                      {cred.apiKey || (cred.login ? `${cred.login} / ${cred.password}` : '—')}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2">
                                    {cred.assignedTo ? (
                                      <div>
                                        <span className="text-xs font-medium" style={isDark ? { color: '#86efac' } : { color: '#16a34a' }}>
                                          {cred.assignedTo}
                                        </span>
                                        {cred.assignedAt && (
                                          <span className="block text-[10px] mt-0.5" style={isDark ? { color: 'rgba(255,255,255,0.35)' } : { color: '#9ca3af' }}>
                                            {new Date(cred.assignedAt).toLocaleString('ru-RU')}
                                          </span>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-xs" style={isDark ? { color: 'rgba(255,255,255,0.3)' } : { color: '#d1d5db' }}>
                                        Свободен
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-3 py-2 text-right">
                                    <div className="inline-flex items-center gap-1">
                                      {cred.assignedTo && (
                                        <button type="button" title="Заменить на свободный"
                                          disabled={credentialActionLoading === cred.id}
                                          onClick={() => {
                                            const freeCount = typedCreds.filter(c => !c.assignedTo).length
                                            if (freeCount === 0) {
                                              setCredentialActionError('Нет свободных ключей. Сначала добавьте новые.')
                                              return
                                            }
                                            if (window.confirm(`Заменить ${competitionType === 'algo' ? 'ключ' : 'аккаунт'} у ${cred.assignedTo} на свободный?`)) {
                                              void handleCredentialAction(cred.id, 'replace')
                                            }
                                          }}
                                          className="p-1.5 rounded-md transition-colors hover:bg-amber-500/10"
                                          style={isDark ? { color: '#fde68a' } : { color: '#d97706' }}>
                                          <RefreshCw className="h-3.5 w-3.5" />
                                        </button>
                                      )}
                                      {cred.assignedTo && (
                                        <button type="button" title="Отозвать"
                                          disabled={credentialActionLoading === cred.id}
                                          onClick={() => {
                                            if (window.confirm(`Отозвать ${competitionType === 'algo' ? 'ключ' : 'аккаунт'} у ${cred.assignedTo}?`)) {
                                              void handleCredentialAction(cred.id, 'revoke')
                                            }
                                          }}
                                          className="p-1.5 rounded-md transition-colors hover:bg-red-500/10"
                                          style={isDark ? { color: '#fca5a5' } : { color: '#ef4444' }}>
                                          <UserX className="h-3.5 w-3.5" />
                                        </button>
                                      )}
                                      <button type="button" title="Переназначить"
                                        disabled={credentialActionLoading === cred.id}
                                        onClick={() => {
                                          setReassignTarget({ credentialId: cred.id, currentEmail: cred.assignedTo })
                                          setReassignEmail('')
                                          setCredentialActionError('')
                                        }}
                                        className="p-1.5 rounded-md transition-colors hover:bg-purple-500/10"
                                        style={isDark ? { color: '#c4b5fd' } : { color: '#7c3aed' }}>
                                        <RotateCcw className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            })()}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              )})()}
          </div>
        ) : (
          <p className="mt-4 text-sm" style={isDark ? { color: 'rgba(255,255,255,0.45)' } : { color: '#6b7280' }}>
            Сначала сохраните competition — затем здесь можно будет загрузить {competitionType === 'algo' ? 'API ключи' : 'демо-аккаунты'}.
          </p>
        )}
          </>
        )}
      </FormCard>

      {/* Settings competitions */}
      <FormCard dark={isDark}>
        <h2 className={titleClass} style={titleStyle}>Settings competitions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Организатор *
            </label>
            <Input
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              required
              placeholder="Название организатора"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Начало competitions *
            </label>
            <Input
              type="datetime-local"
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Окончание competitions *
            </label>
            <Input
              type="datetime-local"
              value={endAt}
              onChange={(e) => setEndAt(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ссылка на competition
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-zinc-500 shrink-0">/competitions/</span>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="manual-algo-trading"
                className="flex-1 min-w-[200px]"
              />
            </div>
            {slugChecking && (
              <p className="mt-1 text-xs text-zinc-500">Проверка ссылки…</p>
            )}
            {slugError && (
              <p className="mt-1 text-xs text-red-400">{slugError}</p>
            )}
            {!slugError && normalizeCompetitionSlug(slug) && (
              <p className="mt-1 text-xs text-emerald-400/90">Ссылка свободна</p>
            )}
            <p className="mt-1 text-xs" style={isDark ? { color: 'rgba(255,255,255,0.45)' } : { color: '#6b7280' }}>
              {localCompetitionId
                ? `Публичный URL: ${getCompetitionPath({ id: localCompetitionId, slug: normalizeCompetitionSlug(slug) || competition?.slug })}`
                : 'Латиница и дефис; если пусто — будет автоматический id'}
            </p>
          </div>

          <div className="md:col-span-2 flex flex-col gap-3 rounded-lg border border-dashed border-gray-600/40 p-4">
            <div className="flex flex-wrap items-center gap-4">
              <input
                type="checkbox"
                id="showOnHomepage"
                checked={showOnHomepage}
                onChange={(e) => handleHomepageToggle(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="showOnHomepage" className="text-sm font-medium" style={isDark ? { color: 'rgba(255,255,255,0.85)' } : undefined}>
                Показывать на главной странице (только одно)
              </label>
            </div>
            {currentHomepageOther && !showOnHomepage && (
              <p className="text-xs" style={isDark ? { color: 'rgba(255,255,255,0.5)' } : { color: '#6b7280' }}>
                Now на главной: «{currentHomepageOther.title}»
              </p>
            )}
            {showOnHomepage ? (
              <p className="text-xs" style={isDark ? { color: 'rgba(255,255,255,0.45)' } : { color: '#6b7280' }}>
                Постеры главной (мобилка и ПК) — в блоках изображений ниже, пункты 3 и 3 в разделах ПК и
                мобилка.
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-4">
              <input
                type="checkbox"
                id="isFeatured"
                checked={isFeatured}
                onChange={(e) => handleFeaturedToggle(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="isFeatured" className="text-sm font-medium" style={isDark ? { color: 'rgba(255,255,255,0.85)' } : undefined}>
                Избранное competition (только одно, дублируется в «Активные»)
              </label>
            </div>
            {currentFeaturedOther && !isFeatured && (
              <p className="text-xs" style={isDark ? { color: 'rgba(255,255,255,0.5)' } : { color: '#6b7280' }}>
                Now в избранных: «{currentFeaturedOther.title}»
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Призовой фонд
            </label>
            <Input
              value={prize}
              onChange={(e) => setPrize(e.target.value)}
              placeholder="Например: 500 000 ₽"
            />
            <p
              className="mt-1 text-xs"
              style={isDark ? { color: 'rgba(255,255,255,0.45)' } : { color: '#6b7280' }}
            >
              Денежный приз or общая сумма фонда — показывается в блоке «Призовой фонд».
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Эквивалент <span className="font-normal text-gray-500">(необязательно)</span>
            </label>
            <Input
              value={prizeEquivalent}
              onChange={(e) => setPrizeEquivalent(e.target.value)}
              placeholder="Например: билеты на конференцию, мерч"
            />
            <p
              className="mt-1 text-xs"
              style={isDark ? { color: 'rgba(255,255,255,0.45)' } : { color: '#6b7280' }}
            >
              Если пусто — блок «Эквивалент» на странице competitions не показывается (как ссылка на
              Telegram).
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ссылка на Telegram-группу
            </label>
            <Input
              value={telegramLink}
              onChange={(e) => setTelegramLink(e.target.value)}
              placeholder="https://t.me/example"
            />
          </div>

          {!hideImages ? (
            <div className="md:col-span-2 space-y-8 border-t border-white/10 pt-6">
              <h3 className="text-base font-medium" style={titleStyle}>
                Изображения competitions
              </h3>
              {apiMode === 'bug-bounty' &&
              competition?.designWorkflow === 'with_designer' ? (
                <p className="text-xs text-amber-300/90">
                  Now макеты у дизайнера. После возврата («Дизайн готов») снова появится загрузка
                  изображений.
                </p>
              ) : (
                <>
              <p className="text-xs -mt-6" style={isDark ? { color: 'rgba(255,255,255,0.45)' } : { color: '#6b7280' }}>
                Сначала четыре изображения для ПК, затем четыре для мобилки — у каждого своя загрузка и
                настройка кадра. Можно пропустить и передать дизайнеру из списка competitions.
              </p>

              <CompetitionPlatformImagesSection
                platform="desktop"
                getImageUrl={getSlotImageUrl}
                onImageUrlChange={setImageUrlForSlot}
                adjustments={imageAdjustments}
                onAdjustmentsChange={setImageAdjustments}
                onUpload={(slot, file) => void uploadCompetitionImage(file, slot)}
                imageUploading={imageUploading}
                showOnHomepage={showOnHomepage}
                dark={isDark}
              />

              <div className="border-t border-white/10 pt-8">
                <CompetitionPlatformImagesSection
                  platform="mobile"
                  getImageUrl={getSlotImageUrl}
                  onImageUrlChange={setImageUrlForSlot}
                  adjustments={imageAdjustments}
                  onAdjustmentsChange={setImageAdjustments}
                  onUpload={(slot, file) => void uploadCompetitionImage(file, slot)}
                  imageUploading={imageUploading}
                  showOnHomepage={showOnHomepage}
                  dark={isDark}
                />
              </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      </FormCard>

      {/* Правила */}
      <FormCard dark={isDark}>
        <h2 className={titleClass} style={titleStyle}>Правила competitions</h2>
        <p className="text-sm mb-4" style={isDark ? { color: 'rgba(255,255,255,0.55)' } : { color: '#6b7280' }}>
          Разделы отображаются на вкладке «Правила» на публичной странице competitions.
        </p>
        <CompetitionRulesEditor
          sections={rulesSections}
          onChange={setRulesSections}
          dark={isDark}
        />
      </FormCard>

      {/* Rating / результаты */}
      <FormCard dark={isDark}>
        <h2 className={titleClass} style={titleStyle}>Rating и результаты</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Тип результатов в таблице рейтинга
          </label>
          <select
            value="profit_loss"
            onChange={() => {}}
            className="input w-full max-w-md"
            disabled
          >
            <option value="profit_loss">Profit / Loss — трейдинговое competition</option>
          </select>
          <p className="mt-2 text-sm" style={isDark ? { color: 'rgba(255,255,255,0.5)' } : { color: '#6b7280' }}>
            Now режим «Points / баллы» временно отключен. Для competitions используется только
            «Profit / Loss». Критерии регистрации можно добавить опционально.
          </p>
        </div>

        {scoringMode === 'profit_loss' ? (
          <div className="mt-6 pt-6 border-t border-white/10">
            <button
              type="button"
              className="w-full flex items-center justify-between rounded-lg border border-white/10 px-4 py-3 text-left transition-colors hover:bg-white/5"
              onClick={() => setIsRegistrationCriteriaOpen((prev) => !prev)}
              aria-expanded={isRegistrationCriteriaOpen}
            >
              <span className="text-base font-medium" style={titleStyle}>
                Критерии регистрации (опрос, опционально)
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${isRegistrationCriteriaOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {isRegistrationCriteriaOpen ? (
              <div className="mt-3">
                <RegistrationCriteriaEditor
                  criteria={registrationCriteria}
                  onChange={setRegistrationCriteria}
                  dark={isDark}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6 pt-6 border-t border-white/10">
          <h3 className="text-base font-medium mb-3" style={titleStyle}>
            Пункты оценки competitions
          </h3>
          <RatingCriteriaEditor
            criteria={ratingCriteria}
            onChange={setRatingCriteria}
            dark={isDark}
          />
        </div>
      </FormCard>

      {/* Кнопки действий */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          disabled={loading}
          style={isDark ? DARK_SECONDARY : undefined}
          onClick={() => void handlePreview()}
          className="flex items-center gap-2"
        >
          <Eye className="w-4 h-4" />
          Предпросмотр
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={loading}
          style={isDark ? DARK_SECONDARY : undefined}
          onClick={async () => {
            setLoading(true)
            setError('')

            try {
              await persistCompetition({
                ...buildCompetitionPayload({ forceStatus: 'draft', clearPreview: true }),
                title: title || 'Черновик',
                shortDescription: shortDescription || '',
                description: description || '',
              })

              if (onSuccess) {
                onSuccess()
              } else {
                router.push('/admin/competitions')
              }
            } catch (err: any) {
              setError(err.message || 'Save error черновика')
            } finally {
              setLoading(false)
            }
          }}
          className="flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save черновик
        </Button>
        {isDark ? (
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all disabled:opacity-50"
            style={GRADIENT_BTN}
          >
            <Save className="w-4 h-4" />
            {loading
              ? 'Saving...'
              : showPublishAction
                ? 'Опубликовать'
                : isPublishedEdit
                  ? 'Обновить на сайте'
                  : competition
                    ? 'Save изменения'
                    : 'Создать competition'}
          </button>
        ) : (
          <Button type="submit" variant="primary" disabled={loading} className="flex items-center gap-2">
            <Save className="w-4 h-4" />
            {loading
              ? 'Saving...'
              : showPublishAction
                ? 'Опубликовать'
                : isPublishedEdit
                  ? 'Обновить на сайте'
                  : competition
                    ? 'Save изменения'
                    : 'Создать competition'}
          </Button>
        )}
      </div>
    </form>
  )
}
