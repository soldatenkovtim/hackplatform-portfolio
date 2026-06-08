'use client'

import type { CSSProperties, ReactNode } from 'react'
import { scrollToPartnershipSection } from '@/shared/lib/partnership-section'

type PartnershipScrollButtonProps = {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function PartnershipScrollButton({
  children,
  className,
  style,
}: PartnershipScrollButtonProps) {
  return (
    <button
      type="button"
      className={className}
      style={{
        border: 'none',
        cursor: 'pointer',
        ...style,
      }}
      onClick={scrollToPartnershipSection}
    >
      {children}
    </button>
  )
}
