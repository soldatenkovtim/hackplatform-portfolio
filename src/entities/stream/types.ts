export type StreamCategory = 'Trading' | 'Programming' | 'Data Science' | 'Finance' | 'Other'
export type StreamStatus = 'live' | 'upcoming' | 'recorded'

export interface Stream {
  id: string
  title: string
  description: string
  shortDescription: string
  category: StreamCategory
  status: StreamStatus
  streamUrl?: string
  thumbnailUrl?: string
  author: string
  authorAvatar?: string
  viewCount: number
  likeCount?: number
  scheduledDate?: string // для upcoming стримов
  startDate?: string // для live стримов
  endDate?: string // для recorded стримов
  duration?: string // для recorded стримов (например, "1:23:45")
  tags: string[]
  isLive?: boolean
}
