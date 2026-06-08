import type { CompetitionTheme, CompetitionLevel } from '../types'
import { BarChart3, Brain, Code2, Cpu, Database } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const competitionThemeIcons: Record<CompetitionTheme, LucideIcon> = {
  Data: Database,
  AI: Brain,
  ML: Cpu,
  Python: Code2,
  Analytics: BarChart3,
}

export const competitionThemeBadgeColors: Record<CompetitionTheme, string> = {
  Data: 'bg-blue-100 text-blue-800',
  AI: 'bg-purple-100 text-purple-800',
  ML: 'bg-green-100 text-green-800',
  Python: 'bg-yellow-100 text-yellow-800',
  Analytics: 'bg-pink-100 text-pink-800',
}

// Tailwind gradient classes for "cover" section (like Tools cards)
export const competitionThemeGradients: Record<CompetitionTheme, string> = {
  Data: 'from-blue-500 to-cyan-500',
  AI: 'from-purple-500 to-pink-500',
  ML: 'from-green-500 to-emerald-500',
  Python: 'from-amber-500 to-orange-500',
  Analytics: 'from-indigo-500 to-blue-500',
}

// Переводы тем на русский
export const competitionThemeLabels: Record<CompetitionTheme, string> = {
  Data: 'Данные',
  AI: 'Искусственный интеллект',
  ML: 'Машинное обучение',
  Python: 'Python',
  Analytics: 'Аналитика',
}

// Переводы уровней на русский
export const competitionLevelLabels: Record<CompetitionLevel, string> = {
  beginner: 'Начинающий',
  intermediate: 'Средний',
  advanced: 'Продвинутый',
}
