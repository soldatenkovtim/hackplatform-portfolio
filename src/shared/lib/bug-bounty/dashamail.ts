import 'server-only'

import { getBugBountyPasswordResetTtlMinutes } from '@/shared/lib/bug-bounty/password-reset'

type SendPasswordResetEmailArgs = {
  to: string
  resetUrl: string
}

/** Тело запроса transactional.send (JSON): https://dashamail.ru/transactional/ — подстановки в `replace`. */
type DashamailPayload = {
  to: string
  from_email: string
  from_name: string
  subject: string
  /** ID транзакционного шаблона в кабинете Dashamail. */
  message: string
  replace: Record<string, string>
  /**
   * Без обёртки ссылок в clicks.php: иначе при сбое `replace` в трекинг попадает буквальный `%%RESET_URL%%`
   * (параметр `h` в URL клика — base64 от целевого href).
   */
  no_track_clicks?: 0 | 1
}

function parseCommaSeparatedKeys(raw: string | undefined, fallback: string[]): string[] {
  if (!raw?.trim()) return fallback
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`${name} is required`)
  }
  return value
}

export async function sendBugBountyPasswordResetEmail({
  to,
  resetUrl,
}: SendPasswordResetEmailArgs): Promise<void> {
  const apiKey = getRequiredEnv('DASHAMAIL_API_KEY')
  const messageTemplateId = getRequiredEnv('DASHAMAIL_PASSWORD_RESET_TEMPLATE_ID')
  const fromEmail = process.env.DASHAMAIL_FROM_EMAIL?.trim() || 'noreply@beta.comon.ru'
  const fromName = process.env.DASHAMAIL_FROM_NAME?.trim() || 'CorePlatform Admin'
  const subject = process.env.DASHAMAIL_PASSWORD_RESET_SUBJECT?.trim() || 'Сброс пароля'
  const apiUrl =
    process.env.DASHAMAIL_API_URL?.trim() ||
    `https://api.dashamail.com/?method=transactional.send&api_key=${encodeURIComponent(apiKey)}`

  const expiryLabel =
    process.env.DASHAMAIL_PASSWORD_RESET_EXPIRY_LABEL?.trim() ||
    `${getBugBountyPasswordResetTtlMinutes()} мин.`

  const resetUrlKeys = parseCommaSeparatedKeys(process.env.DASHAMAIL_PASSWORD_RESET_URL_KEYS?.trim(), [
    '%%RESET_URL%%',
    '%RESET_URL%',
  ])
  const expiryKeys = parseCommaSeparatedKeys(process.env.DASHAMAIL_PASSWORD_RESET_EXPIRY_KEYS?.trim(), [
    '%%EXPIRY_HOURS%%',
    '%EXPIRY_HOURS%',
  ])

  const replace: Record<string, string> = {}
  for (const key of resetUrlKeys) {
    replace[key] = resetUrl
  }
  for (const key of expiryKeys) {
    replace[key] = expiryLabel
  }

  const trackClicks =
    process.env.DASHAMAIL_TRACK_CLICKS?.trim() === '1' ||
    process.env.DASHAMAIL_TRACK_CLICKS?.trim()?.toLowerCase() === 'true'

  const payload: DashamailPayload = {
    to,
    from_email: fromEmail,
    from_name: fromName,
    subject,
    message: messageTemplateId,
    replace,
    ...(trackClicks ? {} : { no_track_clicks: 1 }),
  }

  /** Как в официальном Ruby-клиенте: `api_key` дублируется в JSON-теле, не только в query. */
  const body = { api_key: apiKey, ...payload }

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const raw = await response.text()
  if (!response.ok) {
    throw new Error(`Dashamail HTTP ${response.status}: ${raw.slice(0, 300)}`)
  }

  let parsed: Record<string, unknown> | null = null
  try {
    parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : null
  } catch {
    // Reply может быть не-JSON; сам факт HTTP 2xx уже достаточен.
  }

  const possibleError =
    (parsed?.error as string | undefined) ||
    (parsed?.message as string | undefined && parsed?.status === 'error'
      ? (parsed.message as string)
      : undefined)
  if (possibleError) {
    throw new Error(`Dashamail API error: ${possibleError}`)
  }
}
