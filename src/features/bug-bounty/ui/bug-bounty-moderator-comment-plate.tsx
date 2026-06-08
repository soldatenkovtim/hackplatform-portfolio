'use client';

import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';

/** Плашка с комментарием модератора при отклонении (Figma: Wrapper-A6, radius 2, padding 10×12). */
export const bugBountyModeratorCommentPlateClass =
  'box-border flex w-full shrink-0 items-center gap-[var(--Spacing-spacing-8,8px)] self-stretch rounded-[var(--Radius-radius-2,2px)] bg-[rgba(255,255,255,0.08)] px-[var(--Spacing-spacing-12,12px)] py-[var(--Spacing-spacing-10,10px)] opacity-100';

type Props = {
  children: ReactNode;
  className?: string;
};

export function BugBountyModeratorCommentPlate({ children, className }: Props) {
  return <div className={cn(bugBountyModeratorCommentPlateClass, className)}>{children}</div>;
}
