'use client'

import { X } from 'lucide-react'
import {
  cookieConsentMobileBodyLineHeightClass,
  cookieConsentMobileBodyTextClass,
} from './cookie-consent-mobile-button-styles'

interface CookieConsentMobileHeaderProps {
  onClose: () => void
  closeLabel?: string
  titleId?: string
  className?: string
}

/** Заголоatок + крестик на одной линии с текстом (16px / leading-6). */
export function CookieConsentMobileHeader({
  onClose,
  closeLabel = 'Close',
  titleId = 'cookie-consent-mobile-title',
  className = 'mb-3',
}: CookieConsentMobileHeaderProps) {
  return (
    <div className={`flex items-start justify-between gap-3 ${className}`}>
      <h2
        id={titleId}
        className={`m-0 flex-1 ${cookieConsentMobileBodyTextClass}`}
      >
        Data processing consent
      </h2>
      <button
        type="button"
        onClick={onClose}
        className={`flex w-[14px] shrink-0 items-center justify-center text-white transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 ${cookieConsentMobileBodyLineHeightClass}`}
        aria-label={closeLabel}
      >
        <X className="size-[14px]" strokeWidth={1.5} aria-hidden />
      </button>
    </div>
  )
}
