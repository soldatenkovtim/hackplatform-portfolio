'use client'

import { CookieConsentIntroText } from './cookie-consent-intro-text'
import { CookieConsentMobileHeader } from './cookie-consent-mobile-header'
import { CookieConsentMobileSwitch } from './cookie-consent-mobile-switch'
import {
  cookieConsentDesktopPrimaryBtnClass,
  cookieConsentMobilePrimaryBtnClass,
} from './cookie-consent-mobile-button-styles'
import type { CookiePreferences } from './lib/use-cookie-preferences'

interface CookieConsentSettingsPanelProps {
  preferences: CookiePreferences
  hasChanges: boolean
  onToggle: (key: keyof CookiePreferences) => void
  onSave: () => void
  onBack: () => void
  onClose: () => void
  titleId?: string
  variant?: 'mobile' | 'desktop'
}

function CookieCategoryRow({
  title,
  description,
  checked,
  onToggle,
}: {
  title: string
  description: string
  checked: boolean
  onToggle: () => void
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <h3 className="m-0 mb-1 font-[family-name:var(--font-inter)] text-[14px] font-medium leading-5 tracking-[-0.2px] text-white/90">
          {title}
        </h3>
        <p className="m-0 font-[family-name:var(--font-inter)] text-[12px] font-normal leading-4 tracking-[-0.2px] text-white/[0.72]">
          {description}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2 pt-0.5">
        <span className="min-w-[35px] text-right font-[family-name:var(--font-inter)] text-[12px] leading-4 tracking-[-0.2px] text-white/[0.72]">
          {checked ? 'On' : 'Off'}
        </span>
        <CookieConsentMobileSwitch
          checked={checked}
          onChange={() => onToggle()}
          label={title}
        />
      </div>
    </div>
  )
}

export function CookieConsentSettingsPanel({
  preferences,
  hasChanges,
  onToggle,
  onSave,
  onBack,
  onClose,
  titleId = 'cookie-consent-settings-title',
  variant = 'mobile',
}: CookieConsentSettingsPanelProps) {
  const saveBtnClass =
    variant === 'desktop' ? cookieConsentDesktopPrimaryBtnClass : cookieConsentMobilePrimaryBtnClass

  return (
    <>
      <CookieConsentMobileHeader titleId={titleId} className="mb-3" onClose={onClose} />

      <div className={variant === 'desktop' ? 'mb-4' : 'min-h-0 flex-1 overflow-y-auto'}>
        <div className="mb-4">
          <CookieConsentIntroText />
        </div>

        <div className="flex flex-col gap-4 pb-1">
          <CookieCategoryRow
            title="Analytics cookies"
            description="For traffic analysis and site improvements (Yandex.Metrica) — enabled by default"
            checked={preferences.analytical}
            onToggle={() => onToggle('analytical')}
          />
          <CookieCategoryRow
            title="Marketing cookies"
            description="For personalized advertising and email campaigns"
            checked={preferences.marketing}
            onToggle={() => onToggle('marketing')}
          />
          <CookieCategoryRow
            title="Functional cookies"
            description="For interactive elements (Rutube videos, maps)."
            checked={preferences.functional}
            onToggle={() => onToggle('functional')}
          />
        </div>
      </div>

      <div
        className={
          variant === 'desktop'
            ? 'mt-2 flex flex-col items-center gap-2'
            : 'mt-4 flex shrink-0 flex-col items-center gap-2 pt-2'
        }
      >
        <button
          type="button"
          onClick={onSave}
          disabled={!hasChanges}
          className={`${saveBtnClass} w-full max-w-[360px] self-start disabled:cursor-not-allowed disabled:opacity-100 enabled:hover:opacity-95 enabled:bg-white enabled:text-[#1a1a1f] disabled:bg-[rgba(255,255,255,0.1)] disabled:text-white/45`}
        >
          {hasChanges ? 'Save changes' : 'No changes'}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="border-0 bg-transparent px-2 py-1 font-[family-name:var(--font-inter)] text-sm font-medium leading-5 tracking-[-0.2px] text-white/[0.72] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
        >
          Back
        </button>
      </div>
    </>
  )
}
