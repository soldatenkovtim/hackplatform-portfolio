'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useBugBountyPlatformChrome } from '@/features/bug-bounty/ui/bug-bounty-platform-chrome'
import { normalizeBugBountyLegalProductSlug } from '@/features/bug-bounty/ui/bug-bounty-legal-href'
import { useCookieSettings } from '@/widgets/cookie-settings/cookie-settings-context'
import { CookieConsentIntroText } from './cookie-consent-intro-text'
import { CookieConsentMobileHeader } from './cookie-consent-mobile-header'
import { CookieConsentMobileSettings } from './cookie-consent-mobile-settings'
import {
  cookieConsentMobileCardClass,
  cookieConsentMobilePrimaryBtnClass,
  cookieConsentMobileSecondaryBtnClass,
} from './cookie-consent-mobile-button-styles'
import { markCookieConsentAccepted } from './lib/cookie-consent-storage'
import type { CookieConsentBannerVisibility } from './lib/use-cookie-consent-banner-visible'
import { useCookiePreferences } from './lib/use-cookie-preferences'

type MobileStep = 'consent' | 'settings'

type Props = {
  visibility: CookieConsentBannerVisibility
}

function parseBugBountySlug(pathname: string): string | null {
  const match = pathname.match(/^\/bugbounty\/([^/]+)/)
  if (!match?.[1]) return null
  return normalizeBugBountyLegalProductSlug(match[1])
}

export function CookieConsentMobileBanner({ visibility }: Props) {
  const pathname = usePathname() ?? ''
  const { platformChromeActive } = useBugBountyPlatformChrome()
  const { isOpen: isFooterSettingsOpen, closeModal } = useCookieSettings()
  const { showConsentBanner, dismiss, refresh } = visibility
  const [step, setStep] = useState<MobileStep>('consent')
  const { ready, preferences, hasChanges, toggle, resetToInitial, save } = useCookiePreferences()

  const bugBountySlug = useMemo(() => parseBugBountySlug(pathname), [pathname])
  const isBugBountyFlow = bugBountySlug !== null

  useEffect(() => {
    if (isFooterSettingsOpen && !showConsentBanner) {
      setStep('settings')
    }
  }, [isFooterSettingsOpen, showConsentBanner])

  const handleAccept = useCallback(() => {
    markCookieConsentAccepted()
    dismiss()
  }, [dismiss])

  const handleOpenSettings = useCallback(() => {
    setStep('settings')
  }, [])

  const handleBack = useCallback(() => {
    resetToInitial()
    if (!showConsentBanner) {
      closeModal()
    } else {
      setStep('consent')
    }
  }, [showConsentBanner, closeModal, resetToInitial])

  const handleSave = useCallback(() => {
    if (!hasChanges) return
    save()
    dismiss()
    refresh()
    closeModal()
  }, [hasChanges, save, dismiss, refresh, closeModal])

  const showFromFooter = !showConsentBanner && isFooterSettingsOpen

  if (!ready || (!showConsentBanner && !showFromFooter)) {
    return null
  }

  const bottomOffset = isBugBountyFlow && !platformChromeActive
    ? 'calc(16px + 69px + env(safe-area-inset-bottom, 0px))'
    : 'calc(16px + env(safe-area-inset-bottom, 0px))'

  const isSettings = showFromFooter || step === 'settings'

  return (
    <div
      className="fixed inset-x-0 z-[89] flex justify-center px-4 md:hidden pointer-events-none"
      style={{ bottom: bottomOffset }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-consent-mobile-title"
        className={`${cookieConsentMobileCardClass} ${
          isSettings ? 'max-h-[min(85vh,calc(100dvh-32px-env(safe-area-inset-bottom)))]' : ''
        }`}
      >
        {isSettings ? (
          <CookieConsentMobileSettings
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
              onClose={handleOpenSettings}
              closeLabel="Customize cookies"
            />

            <div className="mb-3">
              <CookieConsentIntroText />
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleAccept}
                className={`${cookieConsentMobilePrimaryBtnClass} bg-white text-[#1a1a1f] hover:opacity-95`}
              >
                Accept
              </button>
              <button
                type="button"
                onClick={handleOpenSettings}
                className={cookieConsentMobileSecondaryBtnClass}
              >
                Customize
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
