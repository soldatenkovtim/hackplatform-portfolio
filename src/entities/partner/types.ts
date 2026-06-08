export interface Vacancy {
  id: string
  /** Категория для бейджа на карточке */
  category?: string
  /** Цвет бейджа: purple — юриспруденция, blue — аналитика и т.д. */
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

export interface Partner {
  id: string
  name: string
  shortName?: string
  logo: string
  description: string
  fullDescription?: string
  website?: string
  industry?: string
  founded?: string
  headquarters?: string
  employees?: string
  about?: string
  achievements?: string[]
  collaboration?: string
  collaborationTags?: string[]
  vacancies?: Vacancy[]
}
