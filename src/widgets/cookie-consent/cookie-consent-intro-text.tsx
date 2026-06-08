'use client'

import Link from 'next/link'
import { cookieConsentMobileBodyTextClass } from './cookie-consent-mobile-button-styles'
import { useCookieConsentLinks } from './lib/use-cookie-consent-links'

const linkClassName =
  'underline decoration-solid underline-offset-2 [text-underline-position:from-font]'

export function CookieConsentIntroText() {
  const { cookiesPolicyHref, privacyPolicyHref, consentHref } = useCookieConsentLinks()

  return (
    <p className={`m-0 ${cookieConsentMobileBodyTextClass}`}>
      This site processes user data using cookies in accordance with the{' '}
      <Link href={cookiesPolicyHref} className={linkClassName}>
        Cookie Policy
      </Link>{' '}
      and{' '}
      <Link href={privacyPolicyHref} className={linkClassName}>
        Personal Data Processing Policy
      </Link>
      . I consent to the processing of personal data in accordance with the{' '}
      <Link href={consentHref} className={linkClassName}>
        Personal Data Processing Consent
      </Link>
      .
    </p>
  )
}
