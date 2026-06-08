'use client'

import { useMemo } from 'react'
import { usePathname } from 'next/navigation'
import {
  appendBugBountyLegalReturnQuery,
  bugBountyConsentPersonalDataHref,
  bugBountyCookiePolicyHref,
  bugBountyPrivacyPolicyHref,
  bugBountyProductLandingPath,
  normalizeBugBountyLegalProductSlug,
} from '@/features/bug-bounty/ui/bug-bounty-legal-href'

export function useCookieConsentLinks() {
  const pathname = usePathname() ?? ''

  return useMemo(() => {
    const match = pathname.match(/^\/bugbounty\/([^/]+)/)
    const bugBountySlug = match?.[1]
      ? normalizeBugBountyLegalProductSlug(match[1])
      : null
    const isBugBountyFlow = bugBountySlug !== null
    const landingPath = bugBountySlug ? bugBountyProductLandingPath(bugBountySlug) : null

    const withReturn = (href: string) =>
      isBugBountyFlow && landingPath
        ? appendBugBountyLegalReturnQuery(href, landingPath)
        : href

    return {
      cookiesPolicyHref: isBugBountyFlow && bugBountySlug
        ? withReturn(bugBountyCookiePolicyHref(bugBountySlug))
        : '/cookies-policy',
      privacyPolicyHref: isBugBountyFlow && bugBountySlug
        ? withReturn(bugBountyPrivacyPolicyHref(bugBountySlug))
        : '/privacy-policy',
      consentHref: isBugBountyFlow && bugBountySlug
        ? withReturn(bugBountyConsentPersonalDataHref(bugBountySlug))
        : '/consent-personal-data',
    }
  }, [pathname])
}
