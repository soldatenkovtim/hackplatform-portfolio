'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';
import {
  getBugBountyMarketingPrimaryBackground,
  getBugBountyMarketingPrimaryForeground,
} from './bug-bounty-brand-scope';
import { useBugBountyOptional } from './bug-bounty-context';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
};

export function MarketingPrimaryButton({ className, children, type = 'button', style, ...rest }: Props) {
  const ctx = useBugBountyOptional();
  const slug = ctx?.productSlug ?? 'core-platform';
  const bg = getBugBountyMarketingPrimaryBackground(slug);
  const fg = getBugBountyMarketingPrimaryForeground(slug);

  return (
    <button
      type={type}
      className={cn(
        'flex h-14 w-full items-center justify-center rounded-lg px-6 py-4 text-[17px] font-medium tracking-[-0.2px]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      style={{ backgroundImage: bg, color: fg, ...style }}
      {...rest}
    >
      {children}
    </button>
  );
}
