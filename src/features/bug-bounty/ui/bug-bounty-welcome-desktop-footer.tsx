'use client';

import Link from 'next/link';
import { cn } from '@/shared/lib/utils';
import { BugBountyAccountIcon } from './bug-bounty-account-icon';
import {
  appendBugBountyLegalReturnQuery,
  bugBountyCookiePolicyHref,
  bugBountyPrivacyPolicyHref,
  bugBountyProductLandingPath,
} from './bug-bounty-legal-href';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';

type Props = {
  onRegister: () => void;
  participateCtaLabel?: string;
  participateDisabled?: boolean;
  onLogin: () => void;
};

/**
 * Подatал лендинга багбаунти (desktop) — Figma node 370:112159 (фрейм «4» на 370:110904).
 */
export function BugBountyWelcomeDesktopFooter({
  onRegister,
  participateCtaLabel = 'Sign up',
  participateDisabled = false,
  onLogin,
}: Props) {
  const theme = useBugBountyProductTheme();
  const landingPath = bugBountyProductLandingPath(theme.slug);
  const a = theme.assets;
  return (
    <footer className="relative w-full overflow-hidden bg-black text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: `url(${a.desktopHeroGrid})`,
          backgroundSize: theme.footerDesktopHeroGridBackgroundSize,
          backgroundPosition: 'center top',
        }}
        aria-hidden
      />

      <div className="relative z-[1] mx-auto w-full max-w-[1440px] px-4 pb-[56.47px] pt-16 md:px-8 lg:px-12 lg:pb-[56.47px] lg:pt-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-x-12 xl:gap-x-20">
          <div className="flex max-w-md flex-col">
            <img
              src={theme.brandMainLogoSrc}
              alt={theme.brandMainLogoAlt}
              width={theme.brandMainLogoIntrinsicWidth}
              height={theme.brandMainLogoIntrinsicHeight}
              loading="lazy"
              decoding="async"
              className={cn('block object-left', theme.brandMainLogoImgClassName)}
            />
            <p className="mt-[40px] whitespace-pre-line font-tt-hoves-trial text-base font-normal not-italic leading-4 tracking-[-0.32px] text-[#FFF]">
              {theme.footerTagline}
            </p>
          </div>

          <div className="flex min-w-0 w-full flex-col items-center lg:items-end lg:pt-1">
            <div className="flex max-w-full flex-col items-center gap-[20px] lg:items-end">
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex w-fit max-w-full items-center justify-center gap-4 rounded-none border-0 bg-[#141415] px-4 py-[14px] text-center font-tt-hoves-trial text-[18px] font-medium uppercase leading-4 tracking-[-0.2px] text-[#FFF] opacity-100 backdrop-blur-[12px] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                <BugBountyAccountIcon className="text-[#B3B3B3]" />
                Log in to account
              </button>
              <button
                type="button"
                onClick={onRegister}
                disabled={participateDisabled}
                className="inline-flex w-fit max-w-full items-center justify-center gap-0 rounded-none border-0 bb-btn-gradient px-4 py-[14px] text-center font-tt-hoves-trial text-[18px] font-medium uppercase leading-4 tracking-[-0.2px] text-[var(--bb-btn-text)] opacity-100 backdrop-blur-[12px] transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {participateCtaLabel}
              </button>
            </div>
            {theme.supportEmail ? (
              <a
                href={`mailto:${theme.supportEmail}`}
                className="mt-[64.96px] w-full text-center font-tt-hoves-trial text-base font-normal leading-4 text-[#9494A1] transition-colors hover:text-[#9494A1]/80 lg:w-auto lg:self-end lg:text-right"
              >
                {theme.supportEmail}
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-8 flex w-full flex-col gap-6 text-[13px] text-white/50 sm:mt-10 md:text-sm lg:mt-12">
          <div className="flex w-full flex-col items-center gap-y-4 lg:flex-row lg:justify-end">
            <div className="flex flex-col items-center gap-y-4 lg:flex-row lg:items-center lg:gap-x-6">
              <p className="text-center lg:text-right">{theme.footerCopyright}</p>
              <div className="flex flex-col items-center gap-y-2 sm:flex-row sm:gap-x-6">
                <Link
                  href={appendBugBountyLegalReturnQuery(
                    bugBountyPrivacyPolicyHref(theme.slug),
                    landingPath,
                  )}
                  className="underline-offset-2 hover:text-white/70 hover:underline"
                >
                  Privacy Policy
                </Link>
                <Link
                  href={appendBugBountyLegalReturnQuery(
                    bugBountyCookiePolicyHref(theme.slug),
                    landingPath,
                  )}
                  className="underline-offset-2 hover:text-white/70 hover:underline"
                >
                  Cookies policy
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
