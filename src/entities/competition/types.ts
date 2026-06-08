import type { CompetitionImageAdjustments } from './lib/competition-image-adjustments'

export type CompetitionStatus =
  | 'open'
  | 'closed'
  | 'upcoming'
  | 'draft'
  | 'reviewing'
  /** Сохранено на проде, видно только по preview-токену */
  | 'preview'
export type CompetitionTheme = 'Data' | 'AI' | 'ML' | 'Python' | 'Analytics'
export type CompetitionLevel = 'beginner' | 'intermediate' | 'advanced'
export type CompetitionCategory = 'featured' | 'product' | 'algo' | 'ml' | 'recently-closed'

/** Как админ вводит результаты и что показывается в рейтинге */
export type CompetitionScoringMode = 'score' | 'profit_loss'

/** Тип соревнования: algo (выдаются API ключи) или trading (выдаются логин+пароль демо-аккаунта) */
export type CompetitionType = 'algo' | 'trading'

/** Вариант в группе критериев при регистрации на трейдинг-чемп */
export interface CompetitionRegistrationOption {
  id: string
  label: string
  /** Название плашки-категории в рейтинге (если отличается от label) */
  ratingLabel?: string
}

/** Группа чекбоксов (настраивается в админке) */
export interface CompetitionRegistrationCriterion {
  id: string
  label: string
  options: CompetitionRegistrationOption[]
  /** Опции этой группы создают вкладки-категории в таблице рейтинга */
  isRatingCategory?: boolean
  /** Опции этой группы отвечают за переключатель рынка в рейтинге.
   *  Для P/L-соревнования должна быть ровно одна группа с этим флагом. */
  isMarketFilter?: boolean
}

/** Пункт оценки соревнования (до 4 шт., «Свой комментарий» — отдельно) */
export interface CompetitionRatingCriterion {
  id: string
  label: string
  presetKey?: 'championship' | 'tool' | 'tasks' | 'originality'
  leftLabel?: string
  rightLabel?: string
}

export interface CompetitionRuleSection {
  title: string
  body: string
  linkLabel?: string
  linkHref?: string
}

export interface Vacancy {
  id: string
  category?: string
  categoryVariant?: 'purple' | 'blue' | 'yellow' | 'green'
  title: string
  description: string
  requirements?: string[]
  responsibilities?: string[]
  conditions?: string[]
  tags?: string[]
  location?: string
  employmentType?: 'full-time' | 'part-time' | 'contract' | 'remote'
  link?: string
}

export interface TeamVacancies {
  id: string
  title: string
  description: string
  location?: string
}

export interface Competition {
  id: string
  /** Человекочитаемый сегмент URL: /competitions/[slug] */
  slug?: string
  /** Карточка на главной странице (блок «Текущие задачи») */
  showOnHomepage?: boolean
  title: string
  /** Текст плашки в лидерборде (если пусто — используется title) */
  leaderboardBadgeLabel?: string
  description: string
  shortDescription: string
  status: CompetitionStatus
  theme: CompetitionTheme
  level: CompetitionLevel
  startDate: string
  endDate: string
  organizer: string
  prize?: string
  /** Необязательный эквивалент призов (мерч, билеты и т.д.). Пусто — блок скрыт на странице соревнования. */
  prizeEquivalent?: string
  participantsCount: number
  datasetUrl?: string
  /** ID датасета, привязанного к соревнованию. Тег датасета (datasetTag) попадает в tags. */
  datasetId?: string
  rules?: string
  /** Структурированные правила (вкладка «Правила» на странице соревнования) */
  rulesSections?: CompetitionRuleSection[]
  scoringMode?: CompetitionScoringMode
  /** Критерии регистрации для трейдинг-чемпов (чекбоксы на странице соревнования) */
  registrationCriteria?: CompetitionRegistrationCriterion[]
  /** Пункты оценки соревнования участниками (макс. 4) */
  ratingCriteria?: CompetitionRatingCriterion[]
  /** @deprecated Используйте heroMobileImageUrl; сохраняется для совместимости */
  imageUrl?: string
  /** Hero страницы соревнования · мобилка (376×350) */
  heroMobileImageUrl?: string
  /** Hero страницы соревнования · ПК (1440×796) */
  heroDesktopImageUrl?: string
  /** Фон карточки в блоке «Избранные соревнования» на /competitions */
  featuredCardImageUrl?: string
  /** Постер 260×345 в блоке «Competitions и задачи» на главной (мобилка) */
  homepageMobileImageUrl?: string
  /** Карточка 1130×432 на главной (ПК), блок «Competitions и задачи» */
  homepageDesktopImageUrl?: string
  /** Фон карточки участия в профиле (мобилка, 296×240) */
  profileMobileImageUrl?: string
  /** Баннер участия в профиле (ПК, 1130×268) */
  profileDesktopImageUrl?: string
  iconUrl?: string
  /** Настройки кадрирования по слотам (hero, карусель, профиль и т.д.) */
  imageAdjustments?: CompetitionImageAdjustments
  /** Секрет для URL предпросмотра (?preview=...) */
  previewToken?: string
  /** Передача макетов дизайнеру */
  designWorkflow?: 'none' | 'with_designer' | 'designer_done'
  assignedDesignerId?: string
  designerAssignedAt?: string
  designerSubmittedAt?: string
  /** Ссылка на Telegram-группу соревнования (мобилка, вкладка «Описание») */
  telegramLink?: string
  vacancies?: Vacancy[]
  isHiring?: boolean
  category?: CompetitionCategory
  partnerId?: string // ID партнера, который совместно организует конкурс
  /** Теги для фильтрации и поиска. Включает тег датасета (datasetTag) при привязке к датасету. */
  tags?: string[]
  /** Дата создания соревнования */
  createdAt?: string
  /** Дата последнего обновления (проставляется при редактировании опубликованного соревнования) */
  updatedAt?: string
  /** Тип соревнования: algo (API ключи) или trading (демо-аккаунт логин+пароль) */
  competitionType?: CompetitionType
  /** Ссылка для кнопки действия на вкладке API/Аккаунт (например, на торговую платформу) */
  credentialActionUrl?: string
}

export interface CompetitionRating {
  id: string
  competitionId: string
  userId: string
  /** criterionId → 0–100 (нормализованное значение) */
  scores: Record<string, number>
  comment?: string
  createdAt: string
  /** @deprecated читается при миграции старых записей */
  hackathonRating?: number
  toolsRating?: number
  tasksRating?: number
  originalityRating?: number
}

export interface CompetitionRatingsSummary {
  competitionId: string
  totalRatings: number
  nps: number
  criterionAverages: Record<string, number>
  criteria: CompetitionRatingCriterion[]
  ratings: CompetitionRating[]
}
