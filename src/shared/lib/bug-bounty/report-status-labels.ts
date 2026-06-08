/** Statusы репорта (дублируют Prisma enum, без зависимости от @prisma/client в client bundle). */
export const BUG_BOUNTY_REPORT_STATUSES = [
  'PENDING',
  'QA_ACCEPTED',
  'ACCEPTED',
  'REJECTED',
  'AWAITING_RESPONSE',
] as const

export type BugBountyReportStatusCode = (typeof BUG_BOUNTY_REPORT_STATUSES)[number]

/** Подписи в админке и CSV; для participant см. bugBountyParticipantStatusLabelFromCode */
export const BUG_BOUNTY_ADMIN_STATUS_LABEL: Record<BugBountyReportStatusCode, string> = {
  PENDING: 'На проверке',
  QA_ACCEPTED: 'На финальном решении',
  ACCEPTED: 'Принят',
  REJECTED: 'Отклонён',
  AWAITING_RESPONSE: 'Ожидает ответа',
}

export function isBugBountyReportStatusCode(v: string): v is BugBountyReportStatusCode {
  return (BUG_BOUNTY_REPORT_STATUSES as readonly string[]).includes(v)
}

/** Текст для participant: на «финале» очко уже в лидерборде — показываем как принятый баг */
export function bugBountyParticipantStatusLabelFromCode(code: string): string {
  if (code === 'QA_ACCEPTED') return BUG_BOUNTY_ADMIN_STATUS_LABEL.ACCEPTED
  if (code === 'PENDING') return 'Проверяется'
  if (code === 'AWAITING_RESPONSE') return 'Ожидает ответа'
  if (isBugBountyReportStatusCode(code)) return BUG_BOUNTY_ADMIN_STATUS_LABEL[code]
  return code
}
