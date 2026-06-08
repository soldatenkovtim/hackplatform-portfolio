import { BugBountyReportStatus } from '@/shared/lib/bug-bounty/prisma-enums'

const ALLOWED: ReadonlyArray<readonly [BugBountyReportStatus, BugBountyReportStatus]> = [
  [BugBountyReportStatus.PENDING, BugBountyReportStatus.QA_ACCEPTED],
  [BugBountyReportStatus.PENDING, BugBountyReportStatus.ACCEPTED],
  [BugBountyReportStatus.PENDING, BugBountyReportStatus.REJECTED],
  [BugBountyReportStatus.QA_ACCEPTED, BugBountyReportStatus.ACCEPTED],
  [BugBountyReportStatus.QA_ACCEPTED, BugBountyReportStatus.REJECTED],
  [BugBountyReportStatus.QA_ACCEPTED, BugBountyReportStatus.PENDING],
  [BugBountyReportStatus.ACCEPTED, BugBountyReportStatus.REJECTED],
  [BugBountyReportStatus.ACCEPTED, BugBountyReportStatus.PENDING],
  [BugBountyReportStatus.REJECTED, BugBountyReportStatus.PENDING],
]

export function isAllowedBugBountyReportStatusTransition(
  from: BugBountyReportStatus,
  to: BugBountyReportStatus,
): boolean {
  if (from === to) return true
  return ALLOWED.some(([f, t]) => f === from && t === to)
}

/**
 * Переходы из AWAITING_RESPONSE при ручной смене статуса модератором:
 * как из «базового» статуса (`awaitingReplyFromStatus`), плюс явный возврат в PENDING.
 */
export function isAllowedBugBountyReportStatusTransitionFromAwaiting(
  to: BugBountyReportStatus,
  awaitingReplyFromStatus: BugBountyReportStatus | null,
): boolean {
  if (!awaitingReplyFromStatus) return false
  if (to === BugBountyReportStatus.PENDING) {
    if (awaitingReplyFromStatus === BugBountyReportStatus.PENDING) return true
    return isAllowedBugBountyReportStatusTransition(BugBountyReportStatus.QA_ACCEPTED, to)
  }
  return isAllowedBugBountyReportStatusTransition(awaitingReplyFromStatus, to)
}
