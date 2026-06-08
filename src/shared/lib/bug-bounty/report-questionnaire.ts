/**
 * Анкета «Новый баг» для ПК (мастер из 3 шагов). Хранится в `BugBountyReport.questionnaire`.
 * Первый шаг обязателен; поля окружения и вложения на клиенте опциональны (пустые строки / не выбран VPN).
 * Поле `description` дублирует тот же контент плоским текстом — для ленты, экспорта и старых клиентов.
 */

export const BUG_BOUNTY_QUESTIONNAIRE_VERSION = 1 as const

export type BugBountyVpnAnswer = 'yes' | 'no'

/** В анкете VPN может быть не выбран (шаг «Технические данные» опционален). */
export type BugBountyVpnField = BugBountyVpnAnswer | ''

export type BugBountyReportQuestionnaireV1 = {
  v: typeof BUG_BOUNTY_QUESTIONNAIRE_VERSION
  briefSummary: string
  stepsToReproduce: string
  expectedBehavior: string
  actualBehavior: string
  /** Поля «Среда» — необязательные, пустая строка = не указано. */
  deviceAndOs: string
  browserOrAppVersion: string
  region: string
  usesVpnOrProxy: BugBountyVpnField
  /** Локальное время из `<input type="datetime-local">` or свободный текст; до `MAX_OCCURRED_AT`. */
  occurredAtLocal: string
}

const MAX_BRIEF = 500
const MAX_STEPS = 4_000
const MAX_BLOCK = 2_000
const MAX_DEVICE = 500
const MAX_BROWSER = 500
const MAX_REGION = 200
const MAX_OCCURRED_AT = 200
const MAX_DESC = 12_000

export function vpnAnswerLabel(v: BugBountyVpnAnswer): string {
  return v === 'yes' ? 'Да' : 'Нет'
}

export function vpnFieldLabel(v: BugBountyVpnField): string {
  if (v === 'yes' || v === 'no') return vpnAnswerLabel(v)
  return 'Не указано'
}

function clip(s: string, max: number): string {
  const t = s.trim()
  return t.length <= max ? t : t.slice(0, max)
}

/** Нормализация и обрезка полей перед сохранением. */
export function normalizeQuestionnaireV1(raw: BugBountyReportQuestionnaireV1): BugBountyReportQuestionnaireV1 {
  return {
    v: BUG_BOUNTY_QUESTIONNAIRE_VERSION,
    briefSummary: clip(raw.briefSummary, MAX_BRIEF),
    stepsToReproduce: clip(raw.stepsToReproduce, MAX_STEPS),
    expectedBehavior: clip(raw.expectedBehavior, MAX_BLOCK),
    actualBehavior: clip(raw.actualBehavior, MAX_BLOCK),
    deviceAndOs: clip(raw.deviceAndOs, MAX_DEVICE),
    browserOrAppVersion: clip(raw.browserOrAppVersion, MAX_BROWSER),
    region: clip(raw.region, MAX_REGION),
    usesVpnOrProxy:
      raw.usesVpnOrProxy === 'yes' || raw.usesVpnOrProxy === 'no' ? raw.usesVpnOrProxy : '',
    occurredAtLocal: clip(raw.occurredAtLocal, MAX_OCCURRED_AT),
  }
}

export function isBugBountyReportQuestionnaireV1(v: unknown): v is BugBountyReportQuestionnaireV1 {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  if (o.v !== BUG_BOUNTY_QUESTIONNAIRE_VERSION) return false
  const u = o.usesVpnOrProxy
  if (u !== 'yes' && u !== 'no' && u !== '' && u !== null) return false
  const strKeys = [
    'briefSummary',
    'stepsToReproduce',
    'expectedBehavior',
    'actualBehavior',
    'deviceAndOs',
    'browserOrAppVersion',
    'region',
    'occurredAtLocal',
  ] as const
  for (const k of strKeys) {
    if (typeof o[k] !== 'string') return false
  }
  return true
}

export function parseBugBountyQuestionnaireJson(raw: unknown): BugBountyReportQuestionnaireV1 | null {
  if (raw === null || raw === undefined) return null

  let root: unknown = raw
  if (typeof raw === 'string') {
    const t = raw.trim()
    if (!t) return null
    try {
      root = JSON.parse(t) as unknown
    } catch {
      return null
    }
  }

  if (!root || typeof root !== 'object') return null
  const o = root as Record<string, unknown>

  const ver = o.v
  if (ver !== BUG_BOUNTY_QUESTIONNAIRE_VERSION && ver !== '1') return null

  const toStr = (x: unknown): string => (typeof x === 'string' ? x : x == null ? '' : String(x))

  const u = o.usesVpnOrProxy
  let usesVpnOrProxy: BugBountyVpnField = ''
  if (u === 'yes' || u === true) usesVpnOrProxy = 'yes'
  else if (u === 'no' || u === false) usesVpnOrProxy = 'no'

  const candidate = {
    v: BUG_BOUNTY_QUESTIONNAIRE_VERSION,
    briefSummary: toStr(o.briefSummary),
    stepsToReproduce: toStr(o.stepsToReproduce),
    expectedBehavior: toStr(o.expectedBehavior),
    actualBehavior: toStr(o.actualBehavior),
    deviceAndOs: toStr(o.deviceAndOs),
    browserOrAppVersion: toStr(o.browserOrAppVersion),
    region: toStr(o.region),
    usesVpnOrProxy,
    occurredAtLocal: toStr(o.occurredAtLocal),
  }

  const validated = validateQuestionnairePayloadForCreate(candidate)
  return validated.ok ? validated.data : null
}

export type QuestionnaireValidation =
  | { ok: true; data: BugBountyReportQuestionnaireV1 }
  | { ok: false; error: string }

export function validateQuestionnairePayloadForCreate(
  raw: unknown,
): QuestionnaireValidation {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Некорректная анкета' }
  }
  const o = raw as Record<string, unknown>
  if (o.v !== BUG_BOUNTY_QUESTIONNAIRE_VERSION) {
    return { ok: false, error: 'Некорректная версия анкеты' }
  }

  const briefSummary = typeof o.briefSummary === 'string' ? o.briefSummary.trim() : ''
  const stepsToReproduce = typeof o.stepsToReproduce === 'string' ? o.stepsToReproduce.trim() : ''
  const expectedBehavior = typeof o.expectedBehavior === 'string' ? o.expectedBehavior.trim() : ''
  const actualBehavior = typeof o.actualBehavior === 'string' ? o.actualBehavior.trim() : ''
  const deviceAndOs = typeof o.deviceAndOs === 'string' ? o.deviceAndOs.trim() : ''
  const browserOrAppVersion = typeof o.browserOrAppVersion === 'string' ? o.browserOrAppVersion.trim() : ''
  const region = typeof o.region === 'string' ? o.region.trim() : ''
  const occurredAtLocal = typeof o.occurredAtLocal === 'string' ? o.occurredAtLocal.trim() : ''
  const usesVpnRaw = o.usesVpnOrProxy
  const usesVpnOrProxy: BugBountyVpnField =
    usesVpnRaw === 'yes' || usesVpnRaw === true
      ? 'yes'
      : usesVpnRaw === 'no' || usesVpnRaw === false
        ? 'no'
        : ''

  // Обязательны только поля шага 1 (описание проблемы).
  if (!briefSummary) return { ok: false, error: 'Укажите краткое описание проблемы' }
  if (!stepsToReproduce) return { ok: false, error: 'Заполните шаги воспроизведения' }
  if (!expectedBehavior) return { ok: false, error: 'Укажите, что вы ожидали увидеть' }
  if (!actualBehavior) return { ok: false, error: 'Укажите, что произошло вместо этого' }

  const data = normalizeQuestionnaireV1({
    v: BUG_BOUNTY_QUESTIONNAIRE_VERSION,
    briefSummary,
    stepsToReproduce,
    expectedBehavior,
    actualBehavior,
    deviceAndOs,
    browserOrAppVersion,
    region,
    usesVpnOrProxy,
    occurredAtLocal,
  })

  const plain = buildPlainDescriptionFromQuestionnaire(data)
  if (plain.length > MAX_DESC) {
    return { ok: false, error: 'Текст анкеты слишком длинный, сократите поля' }
  }

  /** Плоский JSON для Prisma `Json` (без сюрпризов для драйвера). */
  const serializable = JSON.parse(JSON.stringify(data)) as BugBountyReportQuestionnaireV1
  return { ok: true, data: serializable }
}

export function buildPlainDescriptionFromQuestionnaire(q: BugBountyReportQuestionnaireV1): string {
  const sections: Array<{ title: string; body: string }> = [
    { title: 'Short description', body: q.briefSummary.trim() },
    { title: 'Шаги воспроизведения', body: q.stepsToReproduce.trim() },
    { title: 'Ожидалось', body: q.expectedBehavior.trim() },
    { title: 'Фактически', body: q.actualBehavior.trim() },
    { title: 'Устройство и ОС', body: q.deviceAndOs.trim() },
    { title: 'Браузер / версия приложения', body: q.browserOrAppVersion.trim() },
    { title: 'Регион', body: q.region.trim() },
    {
      title: 'VPN / прокси',
      body: q.usesVpnOrProxy === 'yes' || q.usesVpnOrProxy === 'no' ? vpnAnswerLabel(q.usesVpnOrProxy) : '',
    },
    { title: 'Дата и время возникновения (как указал participant)', body: q.occurredAtLocal.trim() },
  ]

  const lines: string[] = []
  for (const s of sections) {
    if (!s.body) continue
    if (lines.length) lines.push('')
    lines.push(s.title, s.body)
  }
  return lines.join('\n')
}

export function questionnaireTitleFromData(q: BugBountyReportQuestionnaireV1, maxLen = 200): string {
  const t = q.briefSummary.trim().replace(/\s+/g, ' ')
  if (!t) return 'Репорт'
  return t.length <= maxLen ? t : `${t.slice(0, Math.max(0, maxLen - 1))}…`
}
