'use client'

import { useCallback, useEffect, useState } from 'react'
import { useCookieSettings } from '@/widgets/cookie-settings/cookie-settings-context'
import { shouldShowCookieConsentBanner } from './cookie-consent-storage'

export type CookieConsentBannerVisibility = {
  showConsentBanner: boolean
  refresh: () => void
  dismiss: () => void
}

export function useCookieConsentBannerVisible(): CookieConsentBannerVisibility {
  const { isOpen: isSettingsOpen } = useCookieSettings()
  const [hydrated, setHydrated] = useState(false)
  const [rev, setRev] = useState(0)

  useEffect(() => {
    setHydrated(true)
  }, [])

  const refresh = useCallback(() => {
    setRev((r) => r + 1)
  }, [])

  const dismiss = useCallback(() => {
    setRev((r) => r + 1)
  }, [])

  const needsConsent = hydrated && shouldShowCookieConsentBanner()
  const showConsentBanner = needsConsent && !isSettingsOpen

  // rev пересчитыatает show после markCookieConsentAccepted + dismiss()
  void rev

  return { showConsentBanner, refresh, dismiss }
}
