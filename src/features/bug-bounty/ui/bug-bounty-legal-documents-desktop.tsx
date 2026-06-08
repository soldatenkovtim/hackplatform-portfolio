'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { BugBountyCookiePolicyBody } from './bug-bounty-cookie-policy-body';
import { BugBountyPrivacyPolicyBody } from './bug-bounty-privacy-policy-body';
import { BugBountyDisclaimerBody } from './bug-bounty-disclaimer-body';
import { BugBountyServiceTermsBody } from './bug-bounty-service-terms-body';
import { ConsentPersonalDataBody } from './consent-personal-data-body';
import { normalizeBugBountyLegalProductSlug } from './bug-bounty-legal-href';
import { getBugBountyProductTheme } from './bug-bounty-product-theme';

export type BugBountyLegalDocId = 'consent' | 'privacy' | 'cookie' | 'terms' | 'disclaimer';

const NAV: { id: BugBountyLegalDocId; label: string }[] = [
  { id: 'consent', label: 'Consent to personal data processing' },
  { id: 'privacy', label: 'Privacy policy' },
  { id: 'cookie', label: 'Cookie policy' },
  { id: 'terms', label: 'Terms of service' },
  { id: 'disclaimer', label: 'Disclaimer' },
];

type Props = {
  initialDoc: BugBountyLegalDocId;
  productSlug: string;
  onClose: () => void;
};

function docTitle(id: BugBountyLegalDocId): string {
  switch (id) {
    case 'consent':
      return 'Consent to personal data processing';
    case 'privacy':
      return 'Privacy policy';
    case 'cookie':
      return 'Cookie policy';
    case 'terms':
      return 'Terms of service';
    case 'disclaimer':
      return 'Disclaimer';
  }
}

function docSubtitle(id: BugBountyLegalDocId): string | null {
  if (id === 'cookie' || id === 'privacy' || id === 'terms') {
    return 'For the Russian version of the Service, intended only for users located in the Russian Federation';
  }
  return null;
}

export function BugBountyLegalDocumentsDesktop({ initialDoc, productSlug, onClose }: Props) {
  const [active, setActive] = useState<BugBountyLegalDocId>(initialDoc);
  const slug = normalizeBugBountyLegalProductSlug(productSlug);
  const theme = useMemo(() => getBugBountyProductTheme(slug), [slug]);

  useEffect(() => {
    setActive(initialDoc);
  }, [initialDoc]);

  const renderBody = useCallback(() => {
    switch (active) {
      case 'consent':
        return <ConsentPersonalDataBody variant="document" />;
      case 'privacy':
        return <BugBountyPrivacyPolicyBody />;
      case 'cookie':
        return <BugBountyCookiePolicyBody />;
      case 'terms':
        return <BugBountyServiceTermsBody />;
      case 'disclaimer':
        return <BugBountyDisclaimerBody />;
    }
  }, [active]);

  return (
    <div
      className="flex min-h-[100dvh] w-full bg-[var(--Background-BG-bgMain,#040405)] text-[var(--text-icon-black-inverse-a-100,#FFF)]"
      style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'none' }}
    >
      <aside className="flex w-[min(100%,299px)] shrink-0 flex-col border-r border-[rgba(255,255,255,0.10)] px-3 pb-10 pt-4 md:w-[299px] md:px-3 md:pt-5">
        <div className="flex items-center gap-[20px]">
          <button
            type="button"
            onClick={onClose}
            className="flex size-10 shrink-0 items-center justify-center rounded-[6.667px] bg-[rgba(255,255,255,0.08)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))] transition-colors hover:bg-[rgba(255,255,255,0.12)] hover:text-[var(--text-icon-black-inverse-a-100,#FFF)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(255,255,255,0.2)]"
            aria-label="Back"
          >
            <ChevronLeft className="size-5" strokeWidth={2} />
          </button>
          <img
            src={theme.brandMainLogoSrc}
            alt={theme.brandMainLogoAlt}
            width={theme.brandMainLogoIntrinsicWidth}
            height={theme.brandMainLogoIntrinsicHeight}
            className={cn(
              'h-8 w-auto max-w-[200px] shrink object-contain object-left select-none',
              theme.brandMainLogoImgClassName,
            )}
            decoding="async"
          />
        </div>

        <nav className="mt-[20px] flex w-full max-w-[275px] flex-col gap-1" aria-label="Legal documents">
          {NAV.map((item) => {
            const isActive = item.id === active;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(item.id)}
                className={cn(
                  'w-full max-w-[275px] rounded-[2px] px-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(255,255,255,0.15)]',
                  'font-[family-name:var(--Font-Family-Body,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif]',
                  isActive
                    ? 'flex min-h-[46px] items-center bg-[rgba(255,255,255,0.10)] py-2 text-[16px] font-normal leading-6 tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-100,#FFF)]'
                    : 'py-2.5 text-[14px] font-normal leading-5 tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))] hover:bg-[rgba(255,255,255,0.06)]',
                )}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-[var(--Background-BG-bgMain,#040405)] py-5 pl-[80px] pr-6 md:py-6 md:pr-10 lg:py-8 lg:pr-14">
        <div className="max-w-[710px] pb-16">
          <h1
            className={cn(
              'font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif] [font-size:var(--Font-Size-24,24px)] font-semibold leading-[var(--Font-Line-Height-32,32px)] tracking-[var(--Font-Letter-Spacing-Tight-2,-0.4px)] text-[var(--text-icon-black-inverse-a-100,#FFF)]',
              docSubtitle(active) ? 'mb-3' : 'mb-8',
            )}
          >
            {docTitle(active)}
          </h1>
          {docSubtitle(active) ? (
            <p
              className={cn(
                'mb-8 font-[family-name:var(--Font-Family-Body,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif]',
                '[font-size:var(--Font-Size-14,14px)] font-normal leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]',
              )}
            >
              {docSubtitle(active)}
            </p>
          ) : null}
          <div>{renderBody()}</div>
        </div>
      </main>
    </div>
  );
}
