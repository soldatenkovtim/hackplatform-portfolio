'use client';

import { useMemo } from 'react';
import { cn } from '@/shared/lib/utils';
import { useBugBountyOptional } from './bug-bounty-context';
import { getBugBountyProductTheme } from './bug-bounty-product-theme';

type Props = {
  className?: string;
  /** Если страница без `BugBountyProvider` (например `/bugbounty/<slug>/accepted`). */
  productSlug?: string;
};

export function BugBountyLogo({ className, productSlug: slugProp }: Props) {
  const ctx = useBugBountyOptional();
  const slug = slugProp ?? ctx?.productSlug ?? 'core-platform';
  const theme = useMemo(() => getBugBountyProductTheme(slug), [slug]);

  return (
    <div className={cn(theme.welcomeMarkLogoWrapperClassName, className)}>
      <img
        src={theme.assets.finamDiaryLogo}
        alt={theme.diaryMarkLogoAlt}
        className={theme.welcomeMarkLogoImgClassName}
      />
    </div>
  );
}
