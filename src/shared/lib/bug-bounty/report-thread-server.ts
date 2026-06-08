import { Prisma } from '@prisma/client'
import {
  BugBountyModerationActorKind,
  BugBountyReportStatus,
  BugBountyThreadAuthorKind,
} from '@/shared/lib/bug-bounty/prisma-enums'
import { prisma } from '@/shared/lib/db'
import type { BugBountyAttachmentMeta } from '@/shared/lib/bug-bounty/report-attachments-constants'
import {
  MAX_BUG_BOUNTY_FILES,
  isSafeBugBountyUploadId,
} from '@/shared/lib/bug-bounty/report-attachments-constants'

export const BUG_BOUNTY_THREAD_MAX_BODY = 4000

export const MAX_BUG_BOUNTY_THREAD_ATTACHMENTS = MAX_BUG_BOUNTY_FILES

export function parseBugBountyThreadBody(body: unknown): { ok: true; text: string } | { ok: false; error: string } {
  if (typeof body !== 'object' || body === null || !('body' in body)) {
    return { ok: false, error: 'Ожидается JSON с полем body' }
  }
  const raw = (body as { body: unknown }).body
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Некорректный body' }
  }
  const t = raw.trim()
  if (!t) {
    return { ok: false, error: 'Пустое сообщение' }
  }
  if (t.length > BUG_BOUNTY_THREAD_MAX_BODY) {
    return { ok: false, error: `Не длиннее ${BUG_BOUNTY_THREAD_MAX_BODY} символов` }
  }
  return { ok: true, text: t }
}

/**
 * JSON для POST ответа participant в треде: текст и/or uploadIds после чанковой загрузки.
 * Мультipart обрабатывается в route; здесь только JSON.
 */
export function parseParticipantThreadPostJson(body: unknown):
  | { ok: true; bodyText: string; uploadIds: string[] }
  | { ok: false; error: string } {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Ожидается JSON' }
  }
  const o = body as Record<string, unknown>
  const rawBody = o.body
  const bodyText = typeof rawBody === 'string' ? rawBody.trim() : ''
  let uploadIds: string[] = []
  if (Array.isArray(o.uploadIds)) {
    uploadIds = o.uploadIds
      .filter((x): x is string => typeof x === 'string')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .filter((s) => isSafeBugBountyUploadId(s))
  }
  if (!bodyText && uploadIds.length === 0) {
    return { ok: false, error: 'Пустое сообщение' }
  }
  if (bodyText.length > BUG_BOUNTY_THREAD_MAX_BODY) {
    return { ok: false, error: `Не длиннее ${BUG_BOUNTY_THREAD_MAX_BODY} символов` }
  }
  if (uploadIds.length > MAX_BUG_BOUNTY_THREAD_ATTACHMENTS) {
    return { ok: false, error: `Не больше ${MAX_BUG_BOUNTY_THREAD_ATTACHMENTS} файлов` }
  }
  return { ok: true, bodyText, uploadIds }
}

export async function appendAdminBugBountyThreadMessage(params: {
  reportId: string
  text: string
  adminId: string | null
  actorKind: BugBountyModerationActorKind
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const report = await prisma.bugBountyReport.findUnique({
    where: { id: params.reportId },
    select: {
      status: true,
      awaitingReplyFromStatus: true,
    },
  })
  if (!report) {
    return { ok: false, status: 404, error: 'Репорт не найден' }
  }
  if (
    report.status === BugBountyReportStatus.ACCEPTED ||
    report.status === BugBountyReportStatus.REJECTED
  ) {
    return { ok: false, status: 403, error: 'Discussion закрыто' }
  }
  const allowed: BugBountyReportStatus[] = [
    BugBountyReportStatus.PENDING,
    BugBountyReportStatus.QA_ACCEPTED,
    BugBountyReportStatus.AWAITING_RESPONSE,
  ]
  if (!allowed.includes(report.status as BugBountyReportStatus)) {
    return { ok: false, status: 400, error: 'Для этого статуса нельзя писать в чат' }
  }

  let actorLoginSnapshot: string | null = null
  let actorScopeKindSnapshot: string | null = null
  if (params.adminId) {
    const acc = await prisma.bugBountyAdminAccount.findUnique({
      where: { id: params.adminId },
      select: { login: true, scopeKind: true },
    })
    actorLoginSnapshot = acc?.login ?? null
    actorScopeKindSnapshot = acc?.scopeKind ?? null
  }

  await prisma.$transaction(async (tx) => {
    await tx.bugBountyReportThreadMessage.create({
      data: {
        reportId: params.reportId,
        authorKind: BugBountyThreadAuthorKind.ADMIN,
        body: params.text,
        actorAdminLoginSnapshot: actorLoginSnapshot,
      },
    })

    if (report.status === BugBountyReportStatus.AWAITING_RESPONSE) {
      return
    }

    const fromStatus = report.status
    await tx.bugBountyReport.update({
      where: { id: params.reportId },
      data: {
        status: BugBountyReportStatus.AWAITING_RESPONSE,
        awaitingReplyFromStatus: fromStatus,
      },
    })

    await tx.bugBountyReportModerationLog.create({
      data: {
        reportId: params.reportId,
        fromStatus,
        toStatus: BugBountyReportStatus.AWAITING_RESPONSE,
        actorKind: params.actorKind,
        actorAdminAccountId: params.adminId,
        actorLoginSnapshot,
        actorScopeKindSnapshot,
      },
    })
  })

  return { ok: true }
}

export async function appendParticipantBugBountyThreadMessage(params: {
  reportId: string
  participantId: string
  text: string
  attachments?: BugBountyAttachmentMeta[] | null
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const report = await prisma.bugBountyReport.findFirst({
    where: { id: params.reportId, participantId: params.participantId },
    select: {
      status: true,
      awaitingReplyFromStatus: true,
    },
  })
  if (!report) {
    return { ok: false, status: 404, error: 'Репорт не найден' }
  }
  if (report.status !== BugBountyReportStatus.AWAITING_RESPONSE) {
    return { ok: false, status: 400, error: 'Reply возможен только когда модератор ждёт ваш ответ' }
  }
  if (
    report.awaitingReplyFromStatus !== BugBountyReportStatus.PENDING &&
    report.awaitingReplyFromStatus !== BugBountyReportStatus.QA_ACCEPTED
  ) {
    return { ok: false, status: 400, error: 'Репорт в некорректном состоянии' }
  }

  /**
   * Не возвращаем статус в PENDING/QA сразу после ответа participant:
   * иначе чат закрывается для второго и следующих сообщений (UI: canReply только при AWAITING_RESPONSE).
   * Репорт остаётся AWAITING_RESPONSE, awaitingReplyFromStatus сохраняется — выход из режима по действиям модератора.
   */
  const hasAtt = Boolean(params.attachments && params.attachments.length > 0)
  await prisma.bugBountyReportThreadMessage.create({
    data: {
      reportId: params.reportId,
      authorKind: BugBountyThreadAuthorKind.PARTICIPANT,
      body: params.text,
      ...(hasAtt && params.attachments?.length
        ? { attachments: JSON.stringify(params.attachments) }
        : {}),
    },
  })

  return { ok: true }
}

export async function listBugBountyThreadMessages(reportId: string) {
  return prisma.bugBountyReportThreadMessage.findMany({
    where: { reportId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      authorKind: true,
      body: true,
      attachments: true,
      actorAdminLoginSnapshot: true,
      createdAt: true,
    },
  })
}
