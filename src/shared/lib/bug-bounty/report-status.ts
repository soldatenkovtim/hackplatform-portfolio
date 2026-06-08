import { Prisma } from '@prisma/client'
import { BugBountyReportStatus } from '@/shared/lib/bug-bounty/prisma-enums'
import {
  BUG_BOUNTY_ADMIN_STATUS_LABEL,
  bugBountyParticipantStatusLabelFromCode,
  isBugBountyReportStatusCode,
} from '@/shared/lib/bug-bounty/report-status-labels'

/** Statusы репорта, которые дают очко в лидерборде (при отклонении or «в очередь» очко снимается). */
export const BUG_BOUNTY_LEADERBOARD_SCORE_STATUSES: readonly BugBountyReportStatus[] = [
  BugBountyReportStatus.QA_ACCEPTED,
  BugBountyReportStatus.ACCEPTED,
]

/** Админка / экспорт (совпадает с Prisma enum по ключам). */
export const BUG_BOUNTY_STATUS_LABEL = BUG_BOUNTY_ADMIN_STATUS_LABEL as Record<
  BugBountyReportStatus,
  string
>

export function bugBountyParticipantStatusLabel(status: string): string {
  return bugBountyParticipantStatusLabelFromCode(status)
}

export function isBugBountyReportStatus(v: string): v is BugBountyReportStatus {
  return isBugBountyReportStatusCode(v)
}

/** Репорты, которые дают очко в лидерборде / видны в ленте «принятых» (включая уточнение по QA). */
export function bugBountyLeaderboardScoredWhere(): Prisma.BugBountyReportWhereInput {
  return {
    OR: [
      { status: { in: [...BUG_BOUNTY_LEADERBOARD_SCORE_STATUSES] } },
      {
        status: BugBountyReportStatus.AWAITING_RESPONSE,
        awaitingReplyFromStatus: BugBountyReportStatus.QA_ACCEPTED,
      },
    ],
  }
}
