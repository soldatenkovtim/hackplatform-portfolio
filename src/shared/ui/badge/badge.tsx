import { HTMLAttributes, ReactNode } from 'react'
import { clsx } from 'clsx'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  children: ReactNode
}

export function Badge({
  variant = 'primary',
  children,
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={clsx(
        'badge',
        {
          'badge-primary': variant === 'primary',
          'badge-secondary': variant === 'secondary',
          'badge-success': variant === 'success',
          'badge-warning': variant === 'warning',
          'badge-danger': variant === 'danger',
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
