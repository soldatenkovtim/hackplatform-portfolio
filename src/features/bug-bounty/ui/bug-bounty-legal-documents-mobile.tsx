'use client';

import { useMemo } from 'react';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { getBugBountyBrandScopeStyle } from './bug-bounty-brand-scope';
import { BugBountyCookiePolicyBody } from './bug-bounty-cookie-policy-body';
import { BugBountyDisclaimerBody } from './bug-bounty-disclaimer-body';
import type { BugBountyLegalDocId } from './bug-bounty-legal-documents-desktop';
import { BugBountyPrivacyPolicyBody } from './bug-bounty-privacy-policy-body';
import { BugBountyServiceTermsBody } from './bug-bounty-service-terms-body';
import { getBugBountyProductTheme } from './bug-bounty-product-theme';
import { ConsentPersonalDataBody } from './consent-personal-data-body';
import { normalizeBugBountyLegalProductSlug } from './bug-bounty-legal-href';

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

function renderBody(id: BugBountyLegalDocId) {
  switch (id) {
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
}

type Props = {
  docId: BugBountyLegalDocId;
  productSlug: string;
  onClose: () => void;
};

/**
 * Один юридический документ на мобилке: тот же текст, что at праatой колонке ПК,
 * at читаемой колонке на atсю ширину экрана + шапка с брендом багбаунти.
 */
export function BugBountyLegalDocumentsMobile({ docId, productSlug, onClose }: Props) {
  const slug = normalizeBugBountyLegalProductSlug(productSlug);
  const theme = useMemo(() => getBugBountyProductTheme(slug), [slug]);
  const scopeStyle = useMemo(() => getBugBountyBrandScopeStyle(slug), [slug]);
  const sub = docSubtitle(docId);

  return (
    <div
      className="flex min-h-[100dvh] flex-col bg-[var(--Background-BG-bgMain,#040405)] text-[var(--text-icon-black-inverse-a-100,#FFF)]"
      style={{ ...scopeStyle, WebkitOverflowScrolling: 'touch', overscrollBehavior: 'none' }}
    >
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[var(--Background-BG-bgMain,#040405)] backdrop-blur-md">
        <div
          className="flex items-center gap-3 px-4 pb-3 pt-[max(12px,env(safe-area-inset-top,0px))]"
          style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]"
            style={{ touchAction: 'manipulation' }}
            aria-label="Back"
          >
            <ChevronLeft className="size-5" strokeWidth={2.5} />
          </button>
          <img
            src={theme.brandMainLogoSrc}
            alt={theme.brandMainLogoAlt}
            width={theme.brandMainLogoIntrinsicWidth}
            height={theme.brandMainLogoIntrinsicHeight}
            className={cn(
              'h-8 w-auto max-w-[min(200px,calc(100vw-8rem))] shrink object-contain object-left select-none',
              theme.brandMainLogoImgClassName,
            )}
            decoding="async"
          />
        </div>
      </header>

      <main
        className="min-h-0 flex-1 overflow-y-auto bg-[var(--Background-BG-bgMain,#040405)] text-[var(--text-icon-black-inverse-a-100,#FFF)]"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div
          className="mx-auto max-w-[720px] px-4 pb-[max(28px,env(safe-area-inset-bottom,0px))] pt-6 sm:px-5"
          style={{
            paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
            paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
          }}
        >
          <h1 className="font-[family-name:var(--Font-Family-Title,var(--font-inter,'Inter_Variable',Inter)),system-ui,sans-serif] [font-size:var(--Font-Size-24,24px)] font-semibold leading-[var(--Font-Line-Height-32,32px)] tracking-[var(--Font-Letter-Spacing-Tight-2,-0.4px)] text-[var(--text-icon-black-inverse-a-100,#FFF)]">
            {docTitle(docId)}
          </h1>
          {sub ? (
            <p className="mt-3 font-[family-name:var(--Font-Family-Body,var(--font-inter,'Inter_Variable',Inter)),system-ui,sans-serif] [font-size:var(--Font-Size-14,14px)] font-normal leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]">
              {sub}
            </p>
          ) : null}
          <div className={sub ? 'mt-6' : 'mt-5'}>{renderBody(docId)}</div>
        </div>
      </main>
    </div>
  );
}
