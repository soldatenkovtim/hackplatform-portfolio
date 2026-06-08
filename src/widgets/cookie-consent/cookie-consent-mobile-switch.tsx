'use client'

import { clsx } from 'clsx'

interface CookieConsentMobileSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}

/** Переключатель как на collab: компактный pill, актиatный — оранжеatый. */
export function CookieConsentMobileSwitch({
  checked,
  onChange,
  label,
}: CookieConsentMobileSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25',
        checked ? 'justify-end bg-[#ffba30]' : 'justify-start bg-[rgba(192,192,204,0.4)]',
      )}
    >
      <span className="size-5 rounded-full bg-white shadow-sm" />
    </button>
  )
}
