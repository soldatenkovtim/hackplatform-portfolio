export type ToolCategory = 'Trading' | 'Analysis' | 'Data Processing' | 'API' | 'Other'
export type ToolType = 'API' | 'Library' | 'Screener' | 'Platform' | 'Other'

export interface Tool {
  id: string
  title: string
  description: string
  shortDescription: string
  category: ToolCategory
  type: ToolType
  downloadCount: number
  rating?: number
  tags: string[]
  uploadDate: string
  author: string
  downloadUrl?: string
  documentationUrl?: string
  apiEndpoint?: string
  apiKeyRequired?: boolean
  license?: string
  version?: string
  language?: string[] // поддерживаемые языки программирования
  imageUrl?: string
  videoUrl?: string
  videoTitle?: string
  // Дополнительные блоки описания
  targetAudience?: string // Для кого подходит
  targetAudienceTitle?: string // Кастомный заголовок для блока targetAudience
  useCases?: string // Топ пользовательских кейсов
  useCasesTitle?: string // Кастомный заголовок для блока useCases
  advantages?: string // Конкурентные преимущества
  advantagesTitle?: string // Кастомный заголовок для блока advantages
  gettingStarted?: string // Как начать
  gettingStartedTitle?: string // Кастомный заголовок для блока gettingStarted
}
