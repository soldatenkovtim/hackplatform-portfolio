import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d)
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export function getTimeRemaining(endDate: Date | string): {
  days: number
  hours: number
  minutes: number
  seconds: number
} {
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate
  const now = new Date()
  const diff = end.getTime() - now.getTime()

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  return { days, hours, minutes, seconds }
}

/**
 * Форматирует дату в относительный формат (например, "day назад", "2 hourа назад")
 */
export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (seconds < 60) {
    return 'just now'
  } else if (minutes < 60) {
    return `${minutes} ${getPluralForm(minutes, 'minute', 'minutes', 'minutes')} назад`
  } else if (hours < 24) {
    return `${hours} ${getPluralForm(hours, 'hour', 'hourа', 'hourов')} назад`
  } else if (days < 7) {
    return `${days} ${getPluralForm(days, 'day', 'days', 'days')} назад`
  } else if (weeks < 4) {
    return `${weeks} ${getPluralForm(weeks, 'неделю', 'недели', 'недель')} назад`
  } else if (months < 12) {
    return `${months} ${getPluralForm(months, 'месяц', 'месяца', 'месяцев')} назад`
  } else {
    return `${years} ${getPluralForm(years, 'год', 'года', 'лет')} назад`
  }
}

/**
 * Форматирует дату регистрации (например, "Присоединился day назад")
 */
export function formatJoinDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (days === 0) {
    return 'Присоединился сегоdays'
  } else if (days === 1) {
    return 'Присоединился вчера'
  } else if (days < 7) {
    return `Присоединился ${days} ${getPluralForm(days, 'day', 'days', 'days')} назад`
  } else if (weeks < 4) {
    return `Присоединился ${weeks} ${getPluralForm(weeks, 'неделю', 'недели', 'недель')} назад`
  } else if (months < 12) {
    return `Присоединился ${months} ${getPluralForm(months, 'месяц', 'месяца', 'месяцев')} назад`
  } else {
    return `Присоединился ${years} ${getPluralForm(years, 'год', 'года', 'лет')} назад`
  }
}

/**
 * Получает правильную форму слова для русского языка
 * @param count - число
 * @param one - форма для 1 (друг, подписчик, ментор, группа)
 * @param few - форма для 2-4 (друга, подписчика, ментора, группы)
 * @param many - форма для 0, 5+ (друзей, подписчиков, менторов, групп)
 */
export function getPluralForm(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) {
    return one
  } else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return few
  } else {
    return many
  }
}

/**
 * Форматирует число с разделителями тысяч (пробелами) в русском формате.
 * Эта функция гарантирует одинаковый результат на сервере и клиенте,
 * избегая проблем с гидратацией React.
 */
export function formatNumber(num: number | undefined | null): string {
  if (num === undefined || num === null) return '0'
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}
