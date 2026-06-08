/**
 * Одноразовая миграция данных bug bounty из SQLite finamcollabminiapp → HackPlatform.
 *
 * Копирует продукты, сезоны, участников, репорты, вложения, админов, логи модерации.
 * Для каждого участника создаёт/связывает User с тем же email и passwordHash (scrypt).
 *
 * Запуск:
 *   SOURCE_DATABASE_URL="file:/path/to/miniapp/prisma/dev.db" \
 *   DATABASE_URL="file:./prisma/dev.db" \
 *   node scripts/migrate-bug-bounty-from-miniapp.mjs
 *
 * После миграции оба приложения должны указывать на одну DATABASE_URL (HackPlatform) —
 * тогда miniapp и hackplatform синхронизированы без дублирования API.
 */

import { PrismaClient } from '@prisma/client'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const targetUrl = process.env.DATABASE_URL
const sourceUrl = process.env.SOURCE_DATABASE_URL

if (!targetUrl || !sourceUrl) {
  console.error('Нужны DATABASE_URL (цель) и SOURCE_DATABASE_URL (miniapp)')
  process.exit(1)
}

function sqlitePathFromUrl(url) {
  const m = url.match(/^file:(.+)$/)
  if (!m) throw new Error(`Ожидался file: URL, получено: ${url}`)
  return resolve(m[1].replace(/^\.\//, ''))
}

const sourcePath = sqlitePathFromUrl(sourceUrl)
if (!existsSync(sourcePath)) {
  console.error(`Файл источника не найден: ${sourcePath}`)
  process.exit(1)
}

/** SQLite ATTACH должен жить на одном соединении — форсируем connection_limit=1. */
function withSingleConnection(url) {
  if (!url.startsWith('file:')) return url
  return url.includes('?') ? `${url}&connection_limit=1` : `${url}?connection_limit=1`
}

const target = new PrismaClient({ datasources: { db: { url: withSingleConnection(targetUrl) } } })
const source = new PrismaClient({ datasources: { db: { url: sourceUrl } } })

function jsonToString(value) {
  if (value == null) return null
  if (typeof value === 'string') return value
  return JSON.stringify(value)
}

function reportRowForTarget(r) {
  return {
    ...r,
    questionnaire: jsonToString(r.questionnaire),
    attachments: jsonToString(r.attachments),
    status: String(r.status),
    awaitingReplyFromStatus: r.awaitingReplyFromStatus
      ? String(r.awaitingReplyFromStatus)
      : null,
  }
}

function threadRowForTarget(t) {
  return {
    ...t,
    authorKind: String(t.authorKind),
    attachments: jsonToString(t.attachments),
  }
}

function logRowForTarget(l) {
  return {
    ...l,
    fromStatus: String(l.fromStatus),
    toStatus: String(l.toStatus),
    actorKind: String(l.actorKind),
  }
}

/** Miniapp stores attachments as JSONB; HackPlatform uses TEXT — Prisma findMany fails on source. */
async function loadLegacyThreadMessages(db) {
  const rows = await db.$queryRaw`
    SELECT
      id,
      reportId,
      authorKind,
      body,
      CASE WHEN attachments IS NULL THEN NULL ELSE json(attachments) END AS attachments,
      actorAdminLoginSnapshot,
      createdAt
    FROM BugBountyReportThreadMessage
  `
  return rows.map((r) => ({
    ...r,
    createdAt: new Date(r.createdAt),
  }))
}

/** Miniapp DB has no BugBountyParticipant.userId — Prisma client cannot read source via findMany. */
async function loadLegacyParticipants(db) {
  const rows = await db.$queryRaw`
    SELECT id, participantKey, email, displayName, phone, birthDate, passwordHash, createdAt, updatedAt
    FROM BugBountyParticipant
  `
  return rows.map((r) => ({
    ...r,
    birthDate: r.birthDate != null ? new Date(r.birthDate) : null,
    createdAt: new Date(r.createdAt),
    updatedAt: new Date(r.updatedAt),
  }))
}

/**
 * Копирование BugBountyAttachmentPart целиком внутри SQLite (диск-в-диск) через ATTACH.
 * Прод-данные miniapp содержат битый UTF-8 в TEXT-полях и бинарь в data — при чтении через
 * Prisma/napi это падает ("Failed to convert rust String into napi string"). ATTACH + INSERT…SELECT
 * не вытаскивает значения в Node, поэтому проблема обходится полностью.
 *
 * ВАЖНО: обе базы должны лежать на одном томе (как на проде: /data/app.db и /data/hackplatform.db).
 */
async function copyAttachmentPartsViaAttach(targetDb, srcPath) {
  const attachPath = srcPath.replace(/'/g, "''")
  await targetDb.$executeRawUnsafe(`ATTACH DATABASE '${attachPath}' AS legacy_src`)
  try {
    await targetDb.$executeRawUnsafe(`
      INSERT OR IGNORE INTO "BugBountyAttachmentPart"
        ("id","uploadId","reportId","participantId","index","totalParts","mime","name","data","createdAt")
      SELECT
        "id","uploadId","reportId","participantId","index","totalParts","mime","name","data","createdAt"
      FROM legacy_src."BugBountyAttachmentPart"
    `)
    const rows = await targetDb.$queryRawUnsafe(
      `SELECT COUNT(*) AS count FROM legacy_src."BugBountyAttachmentPart"`,
    )
    return Number(rows?.[0]?.count ?? 0)
  } finally {
    await targetDb.$executeRawUnsafe(`DETACH DATABASE legacy_src`)
  }
}

async function main() {
  console.log('Источник:', sourcePath)
  console.log('Цель:', targetUrl)
  console.log('Копирование…')

  const products = await source.bugBountyProduct.findMany()
  for (const p of products) {
    await target.bugBountyProduct.upsert({
      where: { slug: p.slug },
      create: p,
      update: {
        id: p.id,
        name: p.name,
        description: p.description,
        updatedAt: p.updatedAt,
      },
    })
  }
  console.log(`  BugBountyProduct: ${products.length}`)

  const seasons = await source.bugBountySeason.findMany()
  for (const s of seasons) {
    await target.bugBountySeason.upsert({
      where: { productId_slug: { productId: s.productId, slug: s.slug } },
      create: s,
      update: {
        id: s.id,
        name: s.name,
        startsAt: s.startsAt,
        endsAt: s.endsAt,
        updatedAt: s.updatedAt,
      },
    })
  }
  console.log(`  BugBountySeason: ${seasons.length}`)

  const rootSec = await source.bugBountyAdminRootSecurity.findMany()
  for (const r of rootSec) {
    await target.bugBountyAdminRootSecurity.upsert({
      where: { id: r.id },
      create: r,
      update: { totpSecret: r.totpSecret, totpPendingSecret: r.totpPendingSecret },
    })
  }
  console.log(`  BugBountyAdminRootSecurity: ${rootSec.length}`)

  const admins = await source.bugBountyAdminAccount.findMany()
  for (const a of admins) {
    await target.bugBountyAdminAccount.upsert({
      where: { id: a.id },
      create: a,
      update: {
        login: a.login,
        passwordHash: a.passwordHash,
        scopeKind: a.scopeKind,
        productId: a.productId,
        seasonId: a.seasonId,
        lastLoginAt: a.lastLoginAt,
        totpSecret: a.totpSecret,
        totpPendingSecret: a.totpPendingSecret,
      },
    })
  }
  console.log(`  BugBountyAdminAccount: ${admins.length}`)

  const participants = await loadLegacyParticipants(source)
  for (const p of participants) {
    await target.bugBountyParticipant.upsert({
      where: { id: p.id },
      create: { ...p, userId: null },
      update: {
        participantKey: p.participantKey,
        email: p.email,
        displayName: p.displayName,
        phone: p.phone,
        birthDate: p.birthDate,
        passwordHash: p.passwordHash,
        updatedAt: p.updatedAt,
      },
    })

    const email = p.email.trim().toLowerCase()
    let user = await target.user.findUnique({ where: { email } })
    if (!user) {
      user = await target.user.create({
        data: {
          email,
          name: p.displayName,
          phone: p.phone,
          passwordHash: p.passwordHash,
          emailVerified: new Date(),
        },
      })
    } else if (!user.passwordHash && p.passwordHash) {
      await target.user.update({
        where: { id: user.id },
        data: { passwordHash: p.passwordHash },
      })
    }
    await target.bugBountyParticipant.update({
      where: { id: p.id },
      data: { userId: user.id },
    })
  }
  console.log(`  BugBountyParticipant (+ User link): ${participants.length}`)

  const memberships = await source.bugBountyMembership.findMany()
  for (const m of memberships) {
    await target.bugBountyMembership.upsert({
      where: { id: m.id },
      create: m,
      update: { joinedAt: m.joinedAt },
    })
  }
  console.log(`  BugBountyMembership: ${memberships.length}`)

  const reports = await source.bugBountyReport.findMany()
  for (const r of reports) {
    const row = reportRowForTarget(r)
    await target.bugBountyReport.upsert({
      where: { id: r.id },
      create: row,
      update: {
        title: row.title,
        description: row.description,
        questionnaire: row.questionnaire,
        attachments: row.attachments,
        status: row.status,
        awaitingReplyFromStatus: row.awaitingReplyFromStatus,
        rejectionComment: row.rejectionComment,
        reviewedAt: row.reviewedAt,
      },
    })
  }
  console.log(`  BugBountyReport: ${reports.length}`)

  const blobs = await source.bugBountyAttachmentBlob.findMany()
  for (const b of blobs) {
    await target.bugBountyAttachmentBlob.upsert({
      where: { fileId: b.fileId },
      create: b,
      update: { mime: b.mime, data: b.data },
    })
  }
  console.log(`  BugBountyAttachmentBlob: ${blobs.length}`)

  const partsCount = await copyAttachmentPartsViaAttach(target, sourcePath)
  console.log(`  BugBountyAttachmentPart: ${partsCount}`)

  const logs = await source.bugBountyReportModerationLog.findMany()
  for (const l of logs) {
    const row = logRowForTarget(l)
    await target.bugBountyReportModerationLog.upsert({
      where: { id: l.id },
      create: row,
      update: { toStatus: row.toStatus, rejectionComment: row.rejectionComment },
    })
  }
  console.log(`  BugBountyReportModerationLog: ${logs.length}`)

  const threads = await loadLegacyThreadMessages(source)
  for (const t of threads) {
    const row = threadRowForTarget(t)
    await target.bugBountyReportThreadMessage.upsert({
      where: { id: t.id },
      create: row,
      update: { body: row.body, attachments: row.attachments },
    })
  }
  console.log(`  BugBountyReportThreadMessage: ${threads.length}`)

  const resets = await source.bugBountyPasswordResetToken.findMany()
  for (const t of resets) {
    await target.bugBountyPasswordResetToken.upsert({
      where: { id: t.id },
      create: t,
      update: { usedAt: t.usedAt },
    })
  }
  console.log(`  BugBountyPasswordResetToken: ${resets.length}`)

  console.log('\nГотово. Дальше: miniapp DATABASE_URL = тот же файл, что у HackPlatform.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await target.$disconnect()
    await source.$disconnect()
  })
