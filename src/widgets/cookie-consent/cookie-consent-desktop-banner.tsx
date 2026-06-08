'use client'

import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  cookieConsentDesktopCardClass,
  cookieConsentDesktopPrimaryBtnClass,
  cookieConsentDesktopSecondaryBtnClass,
} from './cookie-consent-mobile-button-styles'
import { CookieConsentIntroText } from './cookie-consent-intro-text'
import { CookieConsentMobileHeader } from './cookie-consent-mobile-header'
import { CookieConsentSettingsPanel } from './cookie-consent-settings-panel'
import type { CookieConsentBannerVisibility } from './lib/use-cookie-consent-banner-visible'
import { markCookieConsentAccepted } from './lib/cookie-consent-storage'
import { useCookiePreferences } from './lib/use-cookie-preferences'

type DesktopStep = 'consent' | 'settings'

type Props = {
  visibility: CookieConsentBannerVisibility
}

export function CookieConsentDesktopBanner({ visibility }: Props) {
  const { showConsentBanner, dismiss, refresh } = visibility
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null)
  const [step, setStep] = useState<DesktopStep>('consent')
  const { ready, preferences, hasChanges, toggle, resetToInitial, save } = useCookiePreferences()

  useEffect(() => {
    setPortalRoot(document.body)
  }, [])

  const handleAccept = useCallback(() => {
    markCookieConsentAccepted()
    dismiss()
  }, [dismiss])

  const handleOpenSettings = useCallback(() => {
    setStep('settings')
  }, [])

  const handleBack = useCallback(() => {
    resetToInitial()
    setStep('consent')
  }, [resetToInitial])

  const handleSave = useCallback(() => {
    if (!hasChanges) return
    save()
    dismiss()
    refresh()
  }, [hasChanges, save, dismiss, refresh])

  if (!showConsentBanner || !portalRoot || !ready) {
    return null
  }

  const isSettings = step === 'settings'

  return createPortal(
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby={isSettings ? 'cookie-consent-desktop-settings-title' : 'cookie-consent-desktop-title'}
      className={`fixed bottom-1.5 right-4 z-[200] max-md:hidden lg:bottom-[22px] lg:right-8 ${
        isSettings
          ? `${cookieConsentDesktopCardClass} max-h-[min(85vh,calc(100dvh-24px))] overflow-y-auto`
          : cookieConsentDesktopCardClass
      }`}
    >
      {isSettings ? (
        <CookieConsentSettingsPanel
          variant="desktop"
          titleId="cookie-consent-desktop-settings-title"
          preferences={preferences}
          hasChanges={hasChanges}
          onToggle={toggle}
          onSave={handleSave}
          onBack={handleBack}
          onClose={handleBack}
        />
      ) : (
        <>
          <CookieConsentMobileHeader
            titleId="cookie-consent-desktop-title"
            className="mb-3"
            onClose={handleOpenSettings}
            closeLabel="Customize cookies"
          />

          <div className="mb-4">
            <CookieConsentIntroText />
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleAccept}
              className={`${cookieConsentDesktopPrimaryBtnClass} bg-white text-[#1a1a1f] hover:opacity-95`}
            >
              Accept
            </button>
            <button
              type="button"
              onClick={handleOpenSettings}
              className={cookieConsentDesktopSecondaryBtnClass}
            >
              Customize
            </button>
          </div>
        </>
      )}
    </div>,
    portalRoot,
  )
}
