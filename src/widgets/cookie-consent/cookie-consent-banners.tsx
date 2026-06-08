'use client'

import { CookieConsentDesktopBanner } from './cookie-consent-desktop-banner'
import { CookieConsentMobileBanner } from './cookie-consent-mobile-banner'
import { useCookieConsentBannerVisible } from './lib/use-cookie-consent-banner-visible'

/** Один источник состояния для мобильного и десктопного баннероat. */
export function CookieConsentBanners() {
  const visibility = useCookieConsentBannerVisible()

  return (
    <>
      <CookieConsentMobileBanner visibility={visibility} />
      <CookieConsentDesktopBanner visibility={visibility} />
    </>
  )
}
