'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { isCookieConsentAccepted, markCookieConsentAccepted } from '@/widgets/cookie-consent/lib/cookie-consent-storage';
import {
  appendBugBountyLegalReturnQuery,
  bugBountyConsentPersonalDataHref,
  bugBountyProductLandingPath,
} from './bug-bounty-legal-href';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';

export { BUG_BOUNTY_WELCOME_POLICIES_STORAGE_KEY } from '@/widgets/cookie-consent/lib/cookie-consent-storage';

/**
 * Плашка с политиками (desktop) — макет 623×195, r=2px, Body/XL + кнопка.
 * Шрифт кнопки at макете — TT Hoves Pro Trial; at приложении подключены Inter / Inter Tight — для кнопки используем Inter Tight как ближайший аналог.
 */
export function BugBountyWelcomeDesktopPolicies() {
  const theme = useBugBountyProductTheme();
  const landingPath = bugBountyProductLandingPath(theme.slug);
  const [accepted, setAccepted] = useState<boolean | null>(null);

  useEffect(() => {
    setAccepted(isCookieConsentAccepted());
  }, []);

  const handleAccept = () => {
    markCookieConsentAccepted();
    setAccepted(true);
  };

  if (accepted !== false) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Policy consent"
      className="fixed bottom-4 right-4 z-[90] box-border flex h-[195px] w-[min(623px,calc(100%-32px))] max-w-[623px] flex-col gap-5 overflow-hidden rounded-[2px] bg-white px-[30px] py-5 shadow-[0_12px_40px_rgba(0,0,0,0.35)] lg:bottom-8 lg:right-8"
    >
      <p className="min-h-0 flex-1 font-[family-name:var(--font-inter)] text-[16px] font-normal leading-6 tracking-[-0.2px] text-black">
        This website processes user data using cookies in accordance with the{' '}
        <Link
          href={appendBugBountyLegalReturnQuery(
            bugBountyConsentPersonalDataHref(theme.slug),
            landingPath,
          )}
          className="font-[family-name:var(--font-inter)] text-[16px] font-normal leading-6 tracking-[-0.2px] text-[var(--bb-link)] underline-offset-2 hover:underline"
        >
          User Data Processing Policy
        </Link>
        . By clicking Accept, you agree to the processing of personal data.
      </p>
      <button
        type="button"
        onClick={handleAccept}
        className="flex w-[min(563px,100%)] shrink-0 items-center justify-center gap-4 self-center rounded-[2px] bg-[#040405] px-4 py-[14px] font-[family-name:var(--font-inter-tight)] text-[18px] font-medium uppercase leading-4 tracking-[-0.2px] text-white backdrop-blur-[12px] transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
      >
        Accept
      </button>
    </div>
  );
}
