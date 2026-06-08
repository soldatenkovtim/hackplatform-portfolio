// Временное хранилище для кодов верификации (в продакшене использовать Redis или БД)
const verificationCodes = new Map<string, { code: string; expiresAt: number; phone: string }>()

// Генерация 6-значного кода
export function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export function getVerificationCode(userId: string): { code: string; expiresAt: number; phone: string } | undefined {
  return verificationCodes.get(userId)
}

export function setVerificationCode(userId: string, code: string, phone: string, expiresInMs: number = 5 * 60 * 1000) {
  const expiresAt = Date.now() + expiresInMs
  verificationCodes.set(userId, { code, expiresAt, phone })
}

export function deleteVerificationCode(userId: string) {
  verificationCodes.delete(userId)
}
