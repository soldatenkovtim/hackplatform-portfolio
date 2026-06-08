'use client'

import { CookieConsentSettingsPanel } from './cookie-consent-settings-panel'
import type { CookiePreferences } from './lib/use-cookie-preferences'

interface CookieConsentMobileSettingsProps {
  preferences: CookiePreferences
  hasChanges: boolean
  onToggle: (key: keyof CookiePreferences) => void
  onSave: () => void
  onBack: () => void
  onClose: () => void
}

export function CookieConsentMobileSettings(props: CookieConsentMobileSettingsProps) {
  return <CookieConsentSettingsPanel {...props} variant="mobile" />
}
