// Временное хранилище для кодов верификации email (в продакшене использовать Redis или БД)
// Используем globalThis для сохранения данных между hot-reload в dev режиме
declare global {
  // eslint-disable-next-line no-var
  var emailVerificationCodes: Map<string, { code: string; expiresAt: number; email: string }> | undefined
}

const emailVerificationCodes = globalThis.emailVerificationCodes ?? new Map<string, { code: string; expiresAt: number; email: string }>()

if (process.env.NODE_ENV === 'development') {
  globalThis.emailVerificationCodes = emailVerificationCodes
}

// Генерация 4-значного кода
export function generateEmailCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString()
}

export function getEmailVerificationCode(identifier: string): { code: string; expiresAt: number; email: string } | undefined {
  return emailVerificationCodes.get(identifier)
}

export function setEmailVerificationCode(identifier: string, code: string, email: string, expiresInMs: number = 10 * 60 * 1000) {
  const expiresAt = Date.now() + expiresInMs
  emailVerificationCodes.set(identifier, { code, expiresAt, email })
}

export function deleteEmailVerificationCode(identifier: string) {
  emailVerificationCodes.delete(identifier)
}
