'use client'

import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useCookieSettings } from './cookie-settings-context'
import { CookieConsentSettingsPanel } from '@/widgets/cookie-consent/cookie-consent-settings-panel'
import { cookieConsentDesktopCardClass } from '@/widgets/cookie-consent/cookie-consent-mobile-button-styles'
import {
  markCookieConsentAccepted,
} from '@/widgets/cookie-consent/lib/cookie-consent-storage'
import { useCookiePreferences } from '@/widgets/cookie-consent/lib/use-cookie-preferences'

/**
 * Десктоп: настройки из футера — та же карточка в углу, что и у баннера (Collab).
 * Мобилка: через CookieConsentMobileBanner.
 */
export function CookieSettings() {
  const { isOpen, closeModal } = useCookieSettings()
  const { ready, preferences, hasChanges, toggle, resetToInitial, save } = useCookiePreferences()
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    setPortalRoot(document.body)
  }, [])

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(false)
    }
  }, [isOpen])

  const handleSave = useCallback(() => {
    if (!hasChanges) return
    save()
    markCookieConsentAccepted()
    setIsAnimating(true)
    setTimeout(() => {
      closeModal()
      setIsAnimating(false)
    }, 200)
  }, [hasChanges, save, closeModal])

  const handleBack = useCallback(() => {
    resetToInitial()
    setIsAnimating(true)
    setTimeout(() => {
      closeModal()
      setIsAnimating(false)
    }, 200)
  }, [resetToInitial, closeModal])

  if ((!isOpen && !isAnimating) || !portalRoot || !ready) {
    return null
  }

  if (!isOpen && isAnimating) {
    return null
  }

  return createPortal(
    <div
      className={`fixed bottom-1.5 right-4 z-[200] max-md:hidden lg:bottom-[22px] lg:right-8 ${cookieConsentDesktopCardClass} max-h-[min(85vh,calc(100dvh-24px))] overflow-y-auto transition-opacity duration-200 ${
        isOpen && !isAnimating ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-desktop-settings-title"
      onClick={(e) => e.stopPropagation()}
    >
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
    </div>,
    portalRoot,
  )
}
