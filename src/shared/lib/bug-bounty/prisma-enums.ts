/** Строковые enum-значения (SQLite schema без Prisma enum). */

export const BugBountyReportStatus = {
  PENDING: 'PENDING',
  QA_ACCEPTED: 'QA_ACCEPTED',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  AWAITING_RESPONSE: 'AWAITING_RESPONSE',
} as const

export type BugBountyReportStatus =
  (typeof BugBountyReportStatus)[keyof typeof BugBountyReportStatus]

export const BugBountyThreadAuthorKind = {
  ADMIN: 'ADMIN',
  PARTICIPANT: 'PARTICIPANT',
} as const

export type BugBountyThreadAuthorKind =
  (typeof BugBountyThreadAuthorKind)[keyof typeof BugBountyThreadAuthorKind]

export const BugBountyModerationActorKind = {
  ROOT: 'ROOT',
  ACCOUNT: 'ACCOUNT',
} as const

export type BugBountyModerationActorKind =
  (typeof BugBountyModerationActorKind)[keyof typeof BugBountyModerationActorKind]
