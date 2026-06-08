/**
 * Файл с картинками для замены иконок в интерфейсе.
 * Подставьте свои пути к изображениям (из /public/) или замените файлы в public/icons/.
 */

export const iconImages = {
  /** Логотип приложения */
  logo: '/logo/logo.png',

  /** Иконка профиля / пользователя */
  profile: '/icons/profile.svg',
  /** Иконка входа в аккаунт (кнопка «Log in») */
  login: '/new-icons/Glossy-gradient-user-icon-design.png',
  /** Иконка настроек */
  settings: '/icons/settings.svg',
  /** Иконка выхода */
  logout: '/icons/logout.svg',
  /** Иконка меню (гамбургер) */
  menu: '/icons/menu.svg',
  /** Иконка админ-панели */
  admin: '/icons/admin.svg',
  /** Иконка панели партнёра */
  partner: '/icons/partner.svg',

  /** Community в Telegram (футер) */
  telegram: '/new-icons/telegram-action.png',

  /** Блок «Что могут получить участники» на главной */
  benefitPrizes: '/new-icons/medal-awards.png',
  benefitCareer: '/new-icons/industry-tops%20copy.png',
  benefitFunds: '/new-icons/Upward-trending-glossy-arrow.png',

  /** Вкладки на странице /tools: Дата Сеты, Курсы, Tools, Трансляции */
  toolsTabDatasets: '/new-icons/Stack%20of%20gradient%20discs%20on%20transparent%20background.png',
  toolsTabCourses: '/new-icons/Colourful%20open%20book%20illustration.png',
  toolsTabTools: '/new-icons/Gradient%20combination%20wrench%20on%20transparent%20background.png',
  toolsTabStreams: '/new-icons/Modern%203D%20video%20camera%20icon.png',

  /** Топ-3 на странице /rating: кубок, затем две медали */
  ratingPlace1: '/rating/rating-1-trophy.png',
  ratingPlace2: '/rating/rating-2-medal.png',
  ratingPlace3: '/rating/rating-3-medal.png',

  /** Реакции постов (блог) — при желании можно заменить на свои картинки */
  reactionLike: '/icons/reaction-like.svg',
  reactionLove: '/icons/reaction-love.svg',
  reactionInsightful: '/icons/reaction-insightful.svg',
  reactionHelpful: '/icons/reaction-helpful.svg',
  reactionCelebrate: '/icons/reaction-celebrate.svg',

  /** Иконки для карточек датасетов */
  datasetCalendar: '/new-icons/calendar.svg',
  datasetFile: '/new-icons/file.svg',
} as const

export type IconImageKey = keyof typeof iconImages
