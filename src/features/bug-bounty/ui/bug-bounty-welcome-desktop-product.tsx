'use client';

import { cn } from '@/shared/lib/utils';
import { BUG_BOUNTY_ZIPLIME_SLUG } from './bug-bounty-brand-scope';
import { useBugBounty } from './bug-bounty-context';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';

/** Второй экран welcome /bugbounty (desktop) — Figma node 370:115671. */
export function BugBountyWelcomeDesktopProduct() {
  const { productSlug } = useBugBounty();
  const theme = useBugBountyProductTheme();
  const hideProductMockup = productSlug.trim().toLowerCase() === BUG_BOUNTY_ZIPLIME_SLUG;

  return (
    <section className="relative w-full min-w-0 overflow-x-clip bg-transparent px-4 pb-0 pt-6 md:px-8 lg:px-12">
      {!hideProductMockup ? (
        <div className="relative z-[2] mx-auto mt-0 w-full max-w-[1400px]">
          <div className="relative aspect-[1400/549] w-full overflow-hidden">
            <img
              src={theme.assets.desktopProductMockup}
              alt=""
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute -top-[13.32%] left-0 h-[162.8%] w-full max-w-none object-cover"
            />
          </div>
        </div>
      ) : null}

      <div
        className={cn(
          'relative z-[3] mx-auto flex w-full max-w-[831px] flex-col items-center pb-[120.41px]',
          hideProductMockup ? 'pt-8 md:pt-12 lg:pt-16' : 'pt-[50px]',
        )}
      >
        <h2 className="flex min-h-[41.587px] w-full max-w-[598px] flex-col justify-center text-center font-tt-hoves-trial text-[42px] font-medium uppercase leading-[100%] text-[#FFF] [leading-trim:both] [text-edge:cap]">
          {theme.testProduct.heading}
        </h2>
        <p className="mt-[30px] w-full max-w-[532px] whitespace-pre-line text-center font-tt-hoves-trial text-[18px] font-normal leading-[130%] text-white/[0.6]">
          {theme.testProduct.body}
        </p>
        <a
          href={theme.testProduct.ctaHref ?? theme.appUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-[50px] rounded bb-btn-gradient px-4 py-3.5 text-[18px] font-medium uppercase leading-4 tracking-[-0.2px] text-[var(--bb-btn-text)] backdrop-blur-md transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]"
        >
          {theme.testProduct.ctaLabel}
        </a>
      </div>
    </section>
  );
}
