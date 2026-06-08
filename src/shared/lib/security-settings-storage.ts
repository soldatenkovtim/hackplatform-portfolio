import { formatRelativeTime } from '@/shared/lib/utils'

export type StoredSecuritySettings = {
  passwordEnabled: boolean
  passwordLastChanged: string | null
}

const LEGACY_KEY = 'securitySettings'

export function securitySettingsStorageKey(userId: string): string {
  return `securitySettings:${userId}`
}

function securitySettingsEmailKey(email: string): string {
  return `securitySettings:email:${email.trim().toLowerCase()}`
}

function parseStored(raw: string | null): StoredSecuritySettings | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<StoredSecuritySettings>
    return {
      passwordEnabled: Boolean(parsed.passwordEnabled),
      passwordLastChanged:
        typeof parsed.passwordLastChanged === 'string'
          ? parsed.passwordLastChanged
          : null,
    }
  } catch {
    return null
  }
}

/** Settings безопасности, привязанные к userId (не общий ключ на весь браузер). */
export function loadStoredSecuritySettings(
  userId: string | null | undefined,
  email?: string | null,
): StoredSecuritySettings {
  if (typeof window === 'undefined' || !userId) {
    return { passwordEnabled: false, passwordLastChanged: null }
  }

  const byUserId = parseStored(localStorage.getItem(securitySettingsStorageKey(userId)))
  if (byUserId) return byUserId

  if (email) {
    const byEmail = parseStored(localStorage.getItem(securitySettingsEmailKey(email)))
    if (byEmail) {
      saveStoredSecuritySettings(userId, byEmail)
      return byEmail
    }
  }

  return { passwordEnabled: false, passwordLastChanged: null }
}

export function saveStoredSecuritySettings(
  userId: string,
  settings: StoredSecuritySettings,
): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(securitySettingsStorageKey(userId), JSON.stringify(settings))
  try {
    localStorage.removeItem(LEGACY_KEY)
  } catch {
    /* ignore */
  }
}

export function saveStoredSecuritySettingsForEmail(
  email: string,
  settings: StoredSecuritySettings,
): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(securitySettingsEmailKey(email), JSON.stringify(settings))
  try {
    localStorage.removeItem(LEGACY_KEY)
  } catch {
    /* ignore */
  }
}

/** Удаляет старый общий ключ — из‑за него показывалась чужая дата смены пароля. */
export function clearLegacySecuritySettingsStorage(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(LEGACY_KEY)
  } catch {
    /* ignore */
  }
}

export function formatPasswordSecuritySubtitle(
  hasPassword: boolean,
  passwordLastChanged: string | null,
  accountCreatedAt?: string | null,
): string {
  if (!hasPassword) {
    return 'Используется для входа в аккаунт'
  }
  if (passwordLastChanged) {
    return `Последний раз был сменен ${formatRelativeTime(passwordLastChanged)}`
  }
  if (accountCreatedAt) {
    const created = new Date(accountCreatedAt)
    if (!Number.isNaN(created.getTime())) {
      return `Пароль установлен ${formatRelativeTime(accountCreatedAt)}`
    }
  }
  return 'Пароль установлен'
}
