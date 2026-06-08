export type BugBountyStatus = 'active' | 'upcoming' | 'closed'

export interface BugBounty {
  id: string
  title: string
  heroTitle: string
  subtitle: string
  description: string
  category: string
  reward: string
  endDate: string
  participantsCount: number
  maxSeverity: string
  status: BugBountyStatus
  scope: string[]
  rules: string[]
}
