'use client'

const STORAGE_KEY = 'finam_collab_client_auth_fp'

/** Стабильный id вкладки для заголовка X-Client-Fingerprint (rate limit не только по IP). */
export function getClientFingerprintHeaderValue(): string {
  if (typeof window === 'undefined') return ''
  try {
    let v = sessionStorage.getItem(STORAGE_KEY)
    if (!v) {
      v = crypto.randomUUID()
      sessionStorage.setItem(STORAGE_KEY, v)
    }
    return v
  } catch {
    return ''
  }
}
