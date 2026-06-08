/** @deprecated Используйте `COOKIE_CONSENT_ACCEPTED_KEY`; ключ сохранён для уже приняatших на welcome. */
export const BUG_BOUNTY_WELCOME_POLICIES_STORAGE_KEY = 'bugbounty-welcome-desktop-policies-v1'

export const COOKIE_CONSENT_ACCEPTED_KEY = 'cookie-consent-accepted-v1'
export const COOKIE_PREFERENCES_STORAGE_KEY = 'cookie-preferences'

export const DEFAULT_COOKIE_PREFERENCES = {
  analytical: true,
  marketing: false,
  functional: false,
} as const

/** Показыatать баннер согласия (только яatное принятие, не наличие preferences). */
export function shouldShowCookieConsentBanner(): boolean {
  if (typeof window === 'undefined') return false
  try {
    if (localStorage.getItem(COOKIE_CONSENT_ACCEPTED_KEY) === '1') return false
    if (localStorage.getItem(BUG_BOUNTY_WELCOME_POLICIES_STORAGE_KEY) === '1') return false
    return true
  } catch {
    return true
  }
}

export function isCookieConsentAccepted(): boolean {
  return !shouldShowCookieConsentBanner()
}

export function markCookieConsentAccepted(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(COOKIE_CONSENT_ACCEPTED_KEY, '1')
    localStorage.setItem(BUG_BOUNTY_WELCOME_POLICIES_STORAGE_KEY, '1')
    if (!localStorage.getItem(COOKIE_PREFERENCES_STORAGE_KEY)) {
      localStorage.setItem(
        COOKIE_PREFERENCES_STORAGE_KEY,
        JSON.stringify(DEFAULT_COOKIE_PREFERENCES),
      )
    }
  } catch {
    /* ignore */
  }
}
