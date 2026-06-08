export type UserRole = 'user' | 'admin' | 'partner' | 'mentor'

export type BanReason = 
  | 'spam'
  | 'harassment'
  | 'fake_account'
  | 'violation_of_rules'
  | 'inappropriate_content'
  | 'other'

export interface User {
  id: string
  name: string
  username?: string
  email: string
  avatar?: string
  position?: string
  company?: string
  city?: string
  phone?: string
  phoneVerified?: boolean
  identityVerified?: boolean
  identityVerificationDate?: string
  rank: number
  score: number
  competitionsParticipated: number
  competitionsWon: number
  solutionsSubmitted: number
  createdAt: string
  lastSeenAt?: string
  role?: UserRole // Роль пользователя: 'user' (по умолчанию) или 'admin'
  // Информация о блокировке
  isBlocked?: boolean
  blockedAt?: string
  blockedBy?: string
  blockReason?: BanReason
  blockComment?: string
}

export interface UserStats {
  competitionsParticipated: number
  competitionsWon: number
  totalScore: number
  rank: number
  solutionsSubmitted: number
}

export interface UpdateUserProfileRequest {
  username?: string
  name?: string
}

export interface ActivityHistoryItem {
  id: string
  type: 'competition_joined' | 'competition_won' | 'solution_submitted' | 'achievement_unlocked' | 'profile_updated'
  title: string
  description: string
  timestamp: string
  metadata?: Record<string, any>
}
